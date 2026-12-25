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
    if (!auth) return Promise.reject(new Error("Accounts are not available in demo mode"))
    return createUserWithEmailAndPassword(auth, email, password)
        .catch(function signUpErrorACB(error) {
            throw toReadableAuthError(error)
        })
}

// signing in an existing user
export function signIn(email, password) {
    if (!auth) return Promise.reject(new Error("Accounts are not available in demo mode"))
    return signInWithEmailAndPassword(auth, email, password)
        .catch(function signInErrorACB(error) {
            throw toReadableAuthError(error)
        })
}

// signing out the current user
export function signOutUser() {
    if (!auth) return Promise.resolve()
    return signOut(auth)
        .catch(function signOutErrorACB(error) {
            throw toReadableAuthError(error)
        })
}

// listening to login/logout changes
export function connectToAuth(onUserChanged) {
    // demo mode: report "logged out" once, asynchronously like Firebase does
    if (!auth) {
        queueMicrotask(function demoLoggedOutACB() { onUserChanged(null) })
        return function unsubscribeNoop() {}
    }
    return onAuthStateChanged(auth, onUserChanged)
}
