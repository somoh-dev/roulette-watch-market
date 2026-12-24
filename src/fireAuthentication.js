import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
} from "firebase/auth"

import { auth } from "/src/firebaseApp.js"

// converting Firebase errors into a simple Error with a readable message
function toReadableAuthError(error) {
    const code = error?.code || "auth/unknown"
    const message = error?.message || "Authentication error"
    return new Error(`${code}: ${message}`)
}

// creating a new user account
export function signUp(email, password) {
    return createUserWithEmailAndPassword(auth, email, password)
        .catch(function signUpErrorACB(error) {
            throw toReadableAuthError(error)
        })
}

// signing in an existing user
export function signIn(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
        .catch(function signInErrorACB(error) {
            throw toReadableAuthError(error)
        })
}

// signing out the current user
export function signOutUser() {
    return signOut(auth)
        .catch(function signOutErrorACB(error) {
            throw toReadableAuthError(error)
        })
}

// listening to login/logout changes
export function connectToAuth(onUserChanged) {
    return onAuthStateChanged(auth, onUserChanged)
}
