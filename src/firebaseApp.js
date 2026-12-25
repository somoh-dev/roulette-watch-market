// Firebase app setup (single initialization point)
import { initializeApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"
import { getAuth } from "firebase/auth"
import { firebaseConfig } from "/src/firebaseConfig.js"
import { ACCOUNTS_ENABLED } from "/src/demoMode.js"

// initializing Firebase app (null in demo mode, since getAuth throws without an API key)
export const app = ACCOUNTS_ENABLED ? initializeApp(firebaseConfig) : null

// initializing Firestore and Auth from the same app
export const db = app ? getFirestore(app) : null
export const auth = app ? getAuth(app) : null
