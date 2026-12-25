// Demo mode: the app can run without any keys.
// Each service falls back on its own, so it is possible to use only one of them.

// without a Firebase config there are no accounts, but guest mode still works
export const ACCOUNTS_ENABLED = Boolean(import.meta.env.VITE_FIREBASE_API_KEY);

// without a RapidAPI key the market shows invented watches from demoWatches.js
export const DEMO_MARKET = !import.meta.env.VITE_RAPIDAPI_KEY;
