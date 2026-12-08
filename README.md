# PG App — Paying Guest Mobile Application (PGI Selection Task)

A premium React Native (TypeScript) mobile application developed for **Plant Green Inertia Private Limited (PGI), Chennai**.

## Developer
- **Name:** Prakash S
- **Email:** s.prakash25804@gmail.com
- **Portfolio:** https://prakash-portfolio-xi.vercel.app
- **LinkedIn:** https://www.linkedin.com/in/prakash-s-a068b3374/
- **GitHub:** https://github.com/PRAKASH25804

## Quick Links
- **Demo Login Credentials:** [DEMO_CREDENTIALS.md](./DEMO_CREDENTIALS.md)
- **Project Report:** [PROJECT_REPORT.md](./PROJECT_REPORT.md)

## Tech Stack
- **React Native 0.88 + TypeScript 6.0 + Expo SDK 58**
- **Expo Router** (`src/app/`) with role-based Stack & Bottom Tab navigators
- **Authentication & appointments:** Firebase Authentication (email/password) and Firestore with owner/user access rules
- **Session storage:** Firebase Auth persistence in AsyncStorage and `expo-secure-store` for the local app session
- **GPS & Interactive Maps:** `expo-location` + Leaflet/OpenStreetMap (`react-native-webview`)
- **Notifications:** `expo-notifications` (Daily 8:00 AM quote + New PG deep-link alert)
- **Native Android Home Screen Widget:** Custom Expo Config Plugin (`plugins/withAndroidWidget.js`) generating `QuotePgWidgetProvider.kt` and `WidgetBridgeModule.kt`

## Running Locally
```bash
npm install
npx expo start
```

## Firebase Setup
- Firebase project: `pg-app-aa650`
- Firestore database: `(default)` in `asia-south1` (Mumbai)
- Enable **Email/Password** under Firebase Console → Authentication → Sign-in method before testing sign-up or sign-in.
- Firestore security rules are in `firestore.rules`. Deploy changes with:
  ```bash
  npx firebase-tools deploy --only firestore:rules --project pg-app-aa650
  ```
- Appointment requests and status changes sync in real time for signed-in users and PG owners. OS push notifications while the app is closed are not configured.

## Building Android Release APK
```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```
