# Roulette & Watch Market

A single-page roulette application where users can spin the wheel for virtual money and buy/sell watches that fluctuate in price.

![The roulette wheel with owned watches to the left and the player to the right](docs/screenshots/wheel.png)

> **Note:** The live demo is no longer online, but you can run the app on your own computer in demo mode, without any API keys. See [Setup](#setup).

## Screenshots

| Watch market | Watch details |
| --- | --- |
| ![Watch market with watches to buy](docs/screenshots/market.png) | ![Details of one watch](docs/screenshots/details.png) |
| **Selling a watch** | **Login in demo mode** |
| ![A sale in progress in the list of owned watches](docs/screenshots/selling.png) | ![Login page with the guest button](docs/screenshots/login.png) |

The screenshots show the app in demo mode. The interface was redesigned after the school project; the game rules are the same.

## Setup

Requires Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/somoh-dev/roulette-watch-market.git
cd roulette-watch-market
npm install
npm run dev         # local dev server, open the address it prints
```

`npm run build` creates a production build.

The app uses two external services: Firebase for accounts and saved progress, and a watch database for real watches. Each needs an API key, a personal code that gives the app access to the service. No API keys are included in this repository, but you can play without them.

### Demo mode (no API keys needed)

Without API keys the app starts in demo mode. Click **Play as guest** to play the whole game:

- **Accounts** are turned off, so progress is not saved.
- **The market** shows twelve invented watches from three invented brands (`src/demoWatches.js`). Choose a brand and press **Search**.

### With your own API keys (optional)

```bash
cp .env.example .env.local   # then fill in your own values and restart the dev server
```

| Service | Variables | Gives you |
| --- | --- | --- |
| Firebase project with email/password sign-in and Firestore | `VITE_FIREBASE_*` | Accounts and saved progress |
| RapidAPI key for the Watch Database API | `VITE_RAPIDAPI_KEY` | Real watches in the market |
| Image proxy (optional) | `VITE_PROXY_*` | Watch images loaded through a proxy |

The services are independent: if only one of them is configured, the other stays in demo mode. `.env.local` is ignored by git.

## Architecture

The app follows the Model–View–Presenter pattern:

- **Model** (`src/model/modelapp.js`): game state and rules as a plain JavaScript object, with no React or Firebase code. `src/mobxReactiveModel.js` makes it observable with MobX.
- **Presenters** (`src/presenters`): read from the model, handle user actions and pass data and callbacks to the views.
- **Views** (`src/views`): React components that render the UI.
- **Demo mode** (`src/demoMode.js`): decides from the environment variables which services are available. The demo watches have the same format as the API response, so the model works the same way in both cases.
- **Routing** (`src/App.jsx`): shows the login and register routes to signed-out users, and the game routes to signed-in users and guests.

### How Firebase connects to the model

The model does not know about Firebase. When a user signs in, their Firestore document is connected to the model from the outside:

```js
// src/mobxReactiveModel.js
disposePersistence = connectToPersistence(reactiveModel, reaction, user.uid)
```

`connectToPersistence` (`src/firestoreModel.js`) loads the saved state into the model once, and then a MobX reaction writes changes back to Firestore. Saving is paused while data is loading, and the connection is closed when the user changes. Guests can play without an account, and nothing is saved.

## My contribution

This was a school project. I was mainly responsible for:

- **Architecture:** made sure the codebase followed Model–View–Presenter, separated presenter logic from views and kept the routing consistent
- **Firebase integration:** project configuration, email/password authentication and per-user persistence in Firestore
- **Connecting Firebase to the model:** loading and saving state, and handling sign-in, sign-out and guest mode
- **Login and registration:** the user flow and the routing between signed-in and signed-out states
- **Code cleanup and bug fixes:** removed unused components and code, and fixed bugs in routing, selling watches, sign-out and API configuration

## After the school project

I later continued with the project and added:

- **Demo mode:** the app runs without any API keys, with invented watches in the same format as the API
- **Redesign:** new theme, wheel and avatars, a progress bar towards the next goal and better support for small screens
- **Small fixes:** clearer handling of purchases, ongoing sales and loading errors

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

