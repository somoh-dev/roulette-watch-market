# Roulette & Watch Market

A Single-page Roulette Application where users can spin the wheel for virtual money and buy/sell watches that fluctuate in price.

> **Note:** The live demo is no longer online. The app can be run locally with your own keys, see Setup.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in your own values
npm run dev         # local dev server
npm run build       # production build
```

The app needs a Firebase project (Authentication and Firestore) and a RapidAPI key for the Watch Database API. Watch images can optionally be loaded through an image proxy. All variables are listed in `.env.example`. `.env.local` is ignored by git.

## Architecture

The app follows the Model–View–Presenter pattern:

- **Model** (`src/model/modelapp.js`): game state and rules as a plain JavaScript object, with no React or Firebase code. `src/mobxReactiveModel.js` makes it observable with MobX.
- **Presenters** (`src/presenters`): read from the model, handle user actions and pass data and callbacks to the views.
- **Views** (`src/views`): React components that render the UI.
- **Routing** (`src/App.jsx`): shows the login and register routes to signed-out users, and the game routes to signed-in users and guests.

### How Firebase connects to the model

The model does not know about Firebase. When a user signs in, their Firestore document is connected to the model from the outside:

```js
// src/mobxReactiveModel.js
disposePersistence = connectToPersistence(reactiveModel, reaction, user.uid)
```

`connectToPersistence` (`src/firestoreModel.js`) loads the saved state into the model once, and then a MobX reaction writes changes back to Firestore. Saving is paused while data is loading, and the connection is closed when the user changes. Guests can play without an account, and nothing is saved.

## My contribution

This was a group project with four developers. I was mainly responsible for:

- **Architecture:** made sure the codebase followed Model–View–Presenter, separated presenter logic from views and kept the routing consistent
- **Firebase integration:** project configuration, email/password authentication and per-user persistence in Firestore
- **Connecting Firebase to the model:** loading and saving state, and handling sign-in, sign-out and guest mode
- **Login and registration:** the user flow and the routing between signed-in and signed-out states
- **Code cleanup and bug fixes:** removed unused components and code, and fixed bugs in routing, selling watches, sign-out and API configuration

## Known limitations

The RapidAPI key is read from the environment but sent directly from the browser. In production, the RapidAPI calls would go through a backend so the key is never exposed to the browser.

## Third-party libraries & frameworks

- **React** – UI library (hooks: `useState`, `useEffect`, `useRef`, `useMemo`)
- **React Router DOM** – client-side routing (`createHashRouter`, `RouterProvider`, `Navigate`)
- **React DOM** – rendering React to the DOM (`createRoot`)
- **MobX** – state management (`observable`, `reaction`, `configure`)
- **mobx-react-lite** – React integration for MobX (`observer` decorator)
- **Firebase** – authentication and Firestore database (`getAuth`, `initializeApp`, `getFirestore`, `setDoc`, `getDoc`)
- **Vite** – build tool and dev server
- **Babel React Compiler** – React optimization plugin

All components, views, presenters, and styling are custom-built for this project. The watch catalogue comes from the RapidAPI Watch Database:
https://rapidapi.com/makingdatameaningful/api/watch-database1

