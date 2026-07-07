# BookAmenitiesMobileApp

A React Native (Expo) mobile app for the [Book-Amenities](https://github.com/Rezon669/Book-Amenities) Spring Boot backend — the mobile counterpart to [Book-Amenities-UI](https://github.com/Rezon669/Book-Amenities-UI), letting residents sign up, log in, and book/manage amenity slots from their phone.

Built with Expo SDK 54, React Native 0.81, React Navigation (native-stack), and AsyncStorage for session persistence.

---

## ✨ Features

- **Auth flow** — Sign up, log in, and log out screens; JWT + userId persisted via `AsyncStorage` (mobile's equivalent of the web app's `localStorage`) and cleared on logout regardless of whether the server call succeeds.
- **Home screen** — visual grid of all six amenities (pool, badminton, basketball, table tennis, convention hall, **guest rooms**) with a "Book Slot" CTA into the login flow.
- **Slot booking with amenity-aware form logic:**
  - Standard amenities (pool, badminton, basketball, table tennis) show start/end time dropdowns (30-minute increments, native `DropDownPicker`).
  - **Convention Hall** shows a fixed 2-slot picker (Slot 1 / Slot 2) instead of free time selection.
  - **Guest Rooms** shows a Morning/Night/Full-Day slot picker *plus* a room number picker (Room 1–3) — this amenity type doesn't exist yet in the web UI.
  - Native date picker (`@react-native-community/datetimepicker`) with past dates disabled.
- **My Bookings** — tabbed past/current view with edit (inline text-field form) and delete (native `Alert.alert` confirmation dialogs instead of the web's `window.confirm`).
- **Profile modal** — tap the profile icon to view name, mobile, block, and flat number in a native `Modal`.
- **Account deletion** — destructive action confirmed via a native two-step `Alert.alert`.
- **Centralized API config** — unlike the web UI, the backend base URL lives in one place (`src/config/env.js`), not hardcoded per-screen — a cleaner setup worth carrying back into the web UI.

> **Note:** this mobile app does **not** yet include the AI chatbot feature that exists in Book-Amenities-UI (the web frontend). See Known Limitations.

---

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph Device["Device Storage"]
        AS[("AsyncStorage<br/>userId, token")]
    end

    subgraph Nav["Navigation Stack (App.js, React Navigation)"]
        Home["Home"]
        Login["Login"]
        Signup["Signup"]
        Dashboard["Dashboard"]
    end

    subgraph DashboardScreens["Dashboard (tabs)"]
        DBcomp["Dashboard.js<br/>(header, tabs, profile modal, logout/delete)"]
        BS["BookSlot.js<br/>(embedded tab)"]
        MB["MyBookings.js<br/>(embedded tab)"]
    end

    subgraph Config["src/config/env.js"]
        BASEURL["BASE_URL = http://localhost:8080/api/book-amenities"]
    end

    subgraph API["Book-Amenities Backend"]
        AuthAPI["/login, /logout"]
        UserAPI["/user/*"]
        BookingAPI["/booking/*"]
    end

    Home -->|"Book Slot"| Login
    Login -->|"POST /login"| AuthAPI
    AuthAPI -->|"{ userId, token }"| AS
    AS --> Dashboard
    Signup -->|"POST /user"| UserAPI

    Dashboard --> DBcomp
    DBcomp --> BS
    DBcomp --> MB

    BS -->|"POST /booking"| BookingAPI
    MB -->|"GET past/upcoming,<br/>PUT update, DELETE"| BookingAPI
    DBcomp -->|"GET /user/{userId}"| UserAPI
    DBcomp -->|"POST /logout"| AuthAPI
    DBcomp -->|"DELETE /user/{userId}"| UserAPI

    BS -.-> BASEURL
    MB -.-> BASEURL
    DBcomp -.-> BASEURL
    Login -.-> BASEURL
    Signup -.-> BASEURL
    BASEURL -.-> API
```

**Auth & session flow**

1. `Login.js` posts credentials to `${BASE_URL}/login`; on success, `userId` and `token` are written to `AsyncStorage`.
2. Every authenticated screen reads the token from `AsyncStorage` at request time and sends it as `Authorization: Bearer <token>`.
3. `Dashboard.js`'s logout handler calls `/logout` (blacklists the token server-side), then clears `AsyncStorage` and navigates back to `Home` — done unconditionally so the user is never stuck logged in locally even if the network call fails.

**Amenity-aware booking flow (`BookSlot.js`)**

1. On amenity selection, a `useEffect` swaps the visible form fields:
   - Regular sports amenities → start/end time dropdowns.
   - Convention Hall → a slot picker only.
   - Guest Rooms → a slot picker *and* a room picker, no time inputs.
2. On submit, the date is converted from the picker's `yyyy-mm-dd` to the backend's `dd-MM-yyyy`, and `startTime`/`endTime` are explicitly nulled out for Convention Hall/Guest Rooms bookings (since those use `slot` instead).
3. **Known mismatch to check before relying on Guest Room bookings:** the payload sends a `room` field, but the backend's `BookingRequest` DTO expects `roomNumber` — this field is likely being silently dropped server-side right now. Worth verifying/fixing before demoing guest room bookings specifically.

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native 0.81, React 19 |
| Platform | Expo SDK 54 (managed workflow) |
| Navigation | React Navigation 7 (native-stack, bottom-tabs installed but not yet used) |
| Local storage | `@react-native-async-storage/async-storage` |
| UI inputs | `react-native-dropdown-picker`, `@react-native-picker/picker`, `react-native-element-dropdown`, `react-native-picker-select`, `@react-native-community/datetimepicker` |
| Icons | `@expo/vector-icons` (Ionicons), `react-native-vector-icons` |
| Styling | React Native `StyleSheet` + `expo-linear-gradient` for the shared gradient background |
| Build/Deploy | EAS Build (`eas.json` — development, preview, production profiles) |
| Backend (separate repo) | [Book-Amenities](https://github.com/Rezon669/Book-Amenities) — Spring Boot + Spring AI |

---

## 🗂️ Project Structure

```
├── App.js                        # Navigation stack definition
├── index.js                      # Expo entry point
├── app.json                      # Expo app config (icons, splash, bundle IDs)
├── eas.json                      # EAS Build profiles (dev/preview/production)
├── src/
│   ├── config/env.js              # Single source of truth for BASE_URL
│   ├── components/
│   │   └── GradientScreen.js       # Shared gradient background wrapper
│   └── screens/
│       ├── Home.js                  # Amenity showcase landing screen
│       ├── Login.js                  # Login screen
│       ├── Signup.js                  # Registration screen
│       ├── Dashboard.js                # Tabs, profile modal, logout/delete
│       ├── BookSlot.js                  # Amenity-aware booking form
│       └── MyBookings.js                 # Past/current bookings, edit + delete
└── assets/
    ├── images/                    # Amenity photos (incl. Guest Rooms, unique to mobile)
    └── icon.png, splash-icon.png, adaptive-icon.png  # App icons/splash
```

---

## ⚙️ Getting Started

### Prerequisites
- Node.js 18+ and npm
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (installed automatically via `npx expo`)
- Expo Go app on a physical device, or an Android/iOS simulator
- The [Book-Amenities](https://github.com/Rezon669/Book-Amenities) backend running and reachable from your device/emulator

### Install & run
```bash
npm install
npm start          # opens Expo dev tools / QR code
npm run android     # run on Android emulator/device
npm run ios         # run on iOS simulator (Mac only)
npm run web         # run in a browser via Expo web
```

### Important: update the API URL for physical devices/emulators
`src/config/env.js` currently points to:
```js
const BASE_URL = "http://localhost:8080/api/book-amenities";
```
`localhost` only works when running in a browser or an iOS simulator on the same machine as the backend. For an **Android emulator**, use `http://10.0.2.2:8080/api/book-amenities`; for a **physical device**, use your machine's LAN IP (e.g. `http://192.168.x.x:8080/api/book-amenities`) with both devices on the same network.

---

## ⚠️ Known Limitations / Roadmap

- **No AI chatbot integration yet** — the web frontend (Book-Amenities-UI) has a floating chat widget hitting `/chat-client`; this mobile app doesn't have an equivalent screen/component yet, so the tool-calling + RAG chatbot on the backend isn't reachable from mobile.
- **Guest Room booking field name mismatch** — the app sends `room`, but the backend `BookingRequest` DTO expects `roomNumber`; verify this is actually persisted before relying on it.
- **`localhost` hardcoded as the default `BASE_URL`** — works for web/iOS-simulator-only testing, but needs manual editing for Android emulator or physical device testing (see above). A `.env`-based or environment-aware config (e.g. via `expo-constants`) would remove this friction.
- **No route/auth guarding** — `Dashboard`, `BookSlot`, and `MyBookings` don't check for a valid token before rendering; an expired/missing token just causes API calls to fail rather than redirecting to `Login`.
- **Bottom tabs navigator installed but unused** — `@react-navigation/bottom-tabs` is a dependency but the app currently only uses a stack navigator with manual tab state inside `Dashboard.js`; could be simplified to a real tab navigator.
- **No automated tests.**
- Planned: AI chatbot screen (mirroring the web UI), environment-aware API config, auth-guarded navigation, fix the Guest Room field mismatch, push notifications for booking reminders.

---

## 📄 License

MIT — feel free to use this as a reference implementation for a React Native + Spring Boot booking app.
