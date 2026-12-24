// Firebase app setup (single initialization point)
import { initializeApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"
import { getAuth } from "firebase/auth"
import { firebaseConfig } from "/src/firebaseConfig.js"

// initializing Firebase app
export const app = initializeApp(firebaseConfig)

// initializing Firestore and Auth from the same app
export const db = getFirestore(app)
export const auth = getAuth(app)
