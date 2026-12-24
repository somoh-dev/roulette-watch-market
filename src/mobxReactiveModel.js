import { observable, reaction, configure } from "mobx"
import { model } from "./model/modelapp.js"
import { connectToPersistence } from "./firestoreModel.js"
import { connectToAuth } from "./fireAuthentication.js"

configure({ enforceActions: "never" })

export const reactiveModel = observable(model)

let disposePersistence = null

// auth/UI state (kept outside plain model concerns)
reactiveModel.user = null         // { uid, email } or null
reactiveModel.authReady = false   // becomes true after first onAuthStateChanged callback
reactiveModel.guest = false       // enables "play as guest" without Auth/Firestore persistence
reactiveModel.ready = true        // used for blocking UI while loading Firestore state

function resetModelToDefaults() {
    reactiveModel.balance = 1000
    reactiveModel.betAmount = 200
    reactiveModel.betType = null
    reactiveModel.result = null
    reactiveModel.winnings = 0
    reactiveModel.market.ownedWatches = []
    reactiveModel.market.pendingSales = []  
    reactiveModel.market.pendingSalesMeta = {}
    reactiveModel.currentView = "wheel"

    // keeping the app usable even when logged out
    reactiveModel.ready = true
}

// reacting to login/logout and switching persistence doc
connectToAuth(function authStateChangedACB(user) {
    // remembering auth state for UI (login status, email, logout button, etc.)
    reactiveModel.user = user ? { uid: user.uid, email: user.email } : null
    reactiveModel.authReady = true

    // stopping the previous persistence watcher when user changes
    if (disposePersistence) {
        disposePersistence()
        disposePersistence = null
    }

    if (user) {
        // leaving guest mode when a real user is logged in
        reactiveModel.guest = false

        // blocking UI while loading the user's persisted state
        reactiveModel.ready = false

        // connecting persistence to the logged-in user's document
        disposePersistence = connectToPersistence(reactiveModel, reaction, user.uid)

        // navigating to wheel route on successful login
        try {
            if (typeof window !== 'undefined') {
                window.location.hash = '/wheel'
            }
        } catch (_) {}
    } else {
        // staying in guest mode when user is logged out (no reset, no persistence)
        if (reactiveModel.guest) {
            reactiveModel.ready = true
            reactiveModel.currentView = "wheel"
            // navigating to wheel route in guest mode
            try {
                if (typeof window !== 'undefined') {
                    window.location.hash = '/wheel'
                }
            } catch (_) {}
            return
        }

        // resetting state when logged out (non-guest)
        resetModelToDefaults()
        // navigating to login route when logged out (non-guest)
        try {
            if (typeof window !== 'undefined') {
                window.location.hash = '/login'
            }
        } catch (_) {}
    }
})

function syncCurrentViewWithHash() {
    if (typeof window === 'undefined') {
        return
    }
    const hash = (window.location.hash || '').toLowerCase()
    const nextView = hash.startsWith('#/market') || hash.startsWith('#/details') ? 'market' : 'wheel'
    if (reactiveModel.currentView !== nextView) {
        reactiveModel.currentView = nextView
    }
}

try {
    if (typeof window !== 'undefined') {
        syncCurrentViewWithHash()
        window.addEventListener('hashchange', syncCurrentViewWithHash)
    }
} catch (error) {
    console.warn('Failed to attach hashchange listener', error)
}

// Ensure owned-watch price fluctuation runs when there are owned watches.
// This reaction starts the fluctuation when the owned list becomes non-empty
// and stops it when the list becomes empty. It also handles the case where
// the app is loaded with pre-existing owned watches.
try {
    reaction(
        () => (reactiveModel.market && Array.isArray(reactiveModel.market.ownedWatches) ? reactiveModel.market.ownedWatches.length : 0),
        (len) => {
            if (len > 0 && typeof reactiveModel._startOwnedFluctuation === 'function') {
                reactiveModel._startOwnedFluctuation();
            }
            if (len === 0 && typeof reactiveModel._stopOwnedFluctuation === 'function') {
                reactiveModel._stopOwnedFluctuation();
            }
        },
        { fireImmediately: true }
    );
} catch (e) {
    console.warn('Failed to setup ownedWatches reaction for fluctuations', e);
}
