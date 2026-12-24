// Firestore persistence
import { doc, setDoc, getDoc, deleteField } from "firebase/firestore"
import { db } from "/src/firebaseApp.js"

// storing one document per user
const COLLECTION = "rouletteApp38_users"

export function connectToPersistence(model, watchFunction, userId) {
    // skipping persistence when no user is logged in
    if (!userId) {
        model.ready = true
        return function unsubscribeNoop() {}
    }

    // avoiding saving while reading from Firestore
    model.ready = false

    const firestoreDocRef = doc(db, COLLECTION, userId)

    // returning the model properties that trigger persistence
    function persistenceCheckStateACB() {
        return [
            model.balance,
            model.betAmount,
            model.betType,
            model.result,
            model.winnings,
            // Return shallow copy so MobX reactions detect item-level changes
            Array.isArray(model.market.ownedWatches) ? model.market.ownedWatches.slice() : [],
            model.gameState,
            // do not track pendingSalesMeta; it's ephemeral timing state
        ]
    }

    function ErrorACB(error) {
        console.error(error)
        // keeping the app usable even if Firestore read fails
        model.ready = true
    }

    // saving model state to Firestore when something changes
    function writeToPersistenceACB() {
        if (!model.ready) {
            return
        }

        const docState = {
            balance: model.balance,
            betAmount: model.betAmount,
            betType: model.betType,
            result: model.result,
            winnings: model.winnings,
            ownedWatches: model.market.ownedWatches,
            // pending sales are session-only; clear the field server-side
            pendingSales: deleteField(),
            gameState: model.gameState,
            // note: pendingSalesMeta is not persisted; it's recreated at runtime
        }

        setDoc(firestoreDocRef, docState, { merge: true }).catch(ErrorACB)
    }

    // reading model state from Firestore on startup
    function readFromPersistenceACB(docSnapshot) {
        const data = docSnapshot.data() || {}

        // falling back to default values if data is missing
        model.balance = data.balance ?? 1000
        model.betAmount = data.betAmount ?? 200
        model.betType = data.betType ?? null
        model.result = data.result ?? null
        model.winnings = data.winnings ?? 0
        // ensure ownedWatches preserve all properties including ownedId and riskType
        model.market.ownedWatches = (data.ownedWatches ?? []).map(function restoreOwnedWatchACB(w) {
            return {
                ...w,
                // fallback: regenerate ownedId if missing (shouldn't happen, but defensive)
                ownedId: w.ownedId || `${w.id}-restored-${Date.now()}`,
                // fallback: assign random risk if missing
                riskType: w.riskType || ["low", "medium", "high"][Math.floor(Math.random() * 3)],
            }
        })
        // pendingSales are runtime-only; drop whatever is stored remotely to avoid stuck sales
        model.market.pendingSales = []
        // clearing pending meta since it contains runtime timers; only owned watch state matters
        model.market.pendingSalesMeta = {}
        // restore gameState (won/lost) so end-game overlay persists across reconnects
        model.gameState = data.gameState ?? null

        model.ready = true
    }

    // installing persistence side effect
    const disposer = watchFunction(persistenceCheckStateACB, writeToPersistenceACB)

    // loading persisted data once when app starts
    getDoc(firestoreDocRef)
        .then(readFromPersistenceACB)
        .catch(ErrorACB)

    // returning disposer so persistence can be stopped when user changes
    return disposer
}
