# Project Report: PG App (Paying Guest Mobile Application)

**Submitted to:** HR & Recruitment Team, Plant Green Inertia Private Limited (PGI), Chennai  
**Developed by:** Prakash S ([Portfolio](https://prakash-portfolio-xi.vercel.app) • [LinkedIn](https://www.linkedin.com/in/prakash-s-a068b3374/) • [GitHub](https://github.com/PRAKASH25804))  
**Technology Stack:** React Native (TypeScript) • Expo SDK 58 • Expo Router • Native Android Kotlin Widget  
**Application Package:** `com.pgi.pgapp`

---

## 1. Executive Summary
**PG App** is a cross-platform mobile application built with **React Native (TypeScript)** that connects students and working professionals (**Users**) with verified Paying Guest hostel listings managed by **PG Owners**. The application delivers all mandatory functional, security, notification, and Android Home Screen Widget requirements alongside advanced user-experience features including an adaptive Light/Dark design system, **Smart PG Matchmaker & Monthly Cost Estimator**, and an **Interactive Map Explorer**.

---

## 2. System Architecture & Technology Choices
| Layer | Implementation | Purpose |
| :--- | :--- | :--- |
| **Framework & Language** | React Native 0.88 + TypeScript 6.0 + Expo SDK 58 | Cross-platform Android & iOS codebase with strict type safety |
| **Navigation** | Expo Router (`src/app/`) | File-based stack + role-separated bottom tab navigators (4 User tabs, 3 Owner tabs) |
| **Authentication & Security** | `expo-crypto` (SHA-256 + random 16-byte salt) + `expo-secure-store` | Salted encrypted password storage and encrypted session persistence |
| **Data Persistence** | `@react-native-async-storage/async-storage` + pre-seeded repository | Zero-latency, offline-resilient persistence shared seamlessly between User and Owner roles |
| **Location & Maps** | `expo-location` + Haversine distance + Leaflet/OpenStreetMap (`react-native-webview`) | Automatic GPS detection, reverse geocoding, locality search, and interactive map pins |
| **Media & Gallery** | `expo-image` + `expo-image-picker` | Cached fast image rendering and multi-photo upload from device gallery |
| **Notifications** | `expo-notifications` | Daily 8:00 AM scheduled motivational quote (`DAILY` trigger) + New PG alert with deep-link navigation to `/pg/[id]` |
| **Android Home Widget** | Native Kotlin `QuotePgWidgetProvider` + `WidgetBridgeModule` | Displays today's motivational quote and latest PG added; tapping opens the app |

---

## 3. Implemented Modules & Screen Coverage

### 3.1 Common Authentication Screens
1. **Splash Screen (`src/app/index.tsx`):** Animated PGI brand launch screen that restores encrypted sessions or routes to Sign In.
2. **Sign In (`src/app/(auth)/signin.tsx`):** Role selector (**User** or **PG Owner**), email/password validation, encrypted credential verification, and one-tap Demo Quick-Fill buttons.
3. **Sign Up (`src/app/(auth)/signup.tsx`):**
   - **User Sign Up:** Full Name, DOB Date Picker (`@react-native-community/datetimepicker`), Email validation, Address, 10-digit Phone validation, Gender (`Male` / `Female` / `Other`), Occupation (`Studying` / `Employee`), and **dynamic conditional fields** (College/Course/Year for Studying; Company/Experience for Employee).
   - **PG Owner Sign Up:** Owner Name, PG Name, 10-digit Contact, Email, Area & Full Address + interactive tap-to-pin Map Location, Rent Range (`Min` to `Max`), Gender (`Boys` / `Girls` / `Unisex`), multi-select Sharing (`1, 2, 3, 4`), Room Type (`AC` / `Non-AC` / `AC & Non-AC`), Food (`With food` / `Without food`), multi-select Features, and multi-photo upload.

### 3.2 User Module (4 Bottom Tabs + Details)
- **Home (`src/app/(user)/index.tsx`):** Automatically detects current GPS location, calculates nearby PGs, supports **Change Location** search, renders `"No PG hostels available in this location."` when empty, shows the **Daily Motivational Quote**, and toggles between List and Interactive Map View.
- **All PG (`src/app/(user)/all-pg.tsx`):** Real-time search across names/areas/features plus multi-criteria filters (Gender, AC/Non-AC, With/Without Food, Sharing Type, Max Rent Budget).
- **Favourites & Compare (`src/app/(user)/favourites.tsx`):** Lists saved PGs with heart removal and a **Side-by-Side Comparison Matrix** when 2 or more PGs are selected (automatically highlighting the best-value rent).
- **Profile (`src/app/(user)/profile.tsx`):** View and edit all sign-up details (including conditional Studying/Employee fields), Dark Mode toggle, notification preview, widget sync, and Logout.
- **PG Details (`src/app/pg/[id].tsx`):** Swipeable photo gallery, contact call button, interactive map view with Google Maps handoff, full amenities, Favourite & Compare actions, and Creative Features.

### 3.3 PG Owner Module (3 Bottom Tabs)
- **Home (`src/app/(owner)/index.tsx`):** Displays the **Daily Motivational Quote**, the owner's listed PG(s) with photo gallery and details, **Edit PG Details**, and **Add New PG** (which immediately broadcasts the New PG Notification to users and updates the Home Screen Widget).
- **Favourites (`src/app/(owner)/favourites.tsx`):** Displays **only the anonymous count** of users who favourited the owner's PG(s), enforcing the strict privacy rule that user names, contacts, and personal data are never exposed.
- **Profile (`src/app/(owner)/profile.tsx`):** View/edit owner details, Dark Mode, notification & widget tools, and Logout.

---

## 4. Mandatory Features & Creative Innovation

### 4.1 New PG Notification & Daily Motivational Quote
- Adding a new PG dispatches a notification formatted as:  
  `New PG added: <PG Name> in <Area> - Rs. <Min> to Rs. <Max>`  
  Tapping the notification (or the in-app Notification Inbox item) routes directly to `/pg/[id]` for that hostel.
- The Daily Motivational Quote rotates deterministically by date across User Home, Owner Home, the 8:00 AM daily local notification, and the Android Home Screen Widget.

### 4.2 Native Android Home Screen Widget
- Implemented via a custom Expo Config Plugin (`plugins/withAndroidWidget.js`) generating `QuotePgWidgetProvider.kt`, `WidgetBridgeModule.kt`, and native Android XML layouts (`widget_pg_quote.xml`).
- Displays today's motivational quote and the latest PG added; tapping anywhere on the widget launches `MainActivity`.

### 4.3 Original Creative Feature: Smart PG Matchmaker, Monthly Cost Estimator & Interactive Map Explorer
To elevate the app beyond a basic directory:
1. **Smart PG Matchmaker (`src/services/matchEngine.ts`):** Uses the logged-in user's occupation (`Studying` vs `Employee`), gender preference, WiFi/meal/laundry amenities, and verification status to calculate a personalized **Match % Score** (e.g., `94% Top Match`) and human-readable fit reasons.
2. **Smart Monthly Cost Estimator:** Inside PG Details, users select their preferred sharing tier (1/2/3/4 sharing) and optional meal add-on (for "Without food" PGs) to compute an itemized monthly budget including utilities.
3. **Zero-API-Key Interactive Vector Map (`src/components/PgMapView.tsx`):** Geo-projected SVG map with clickable rent pins, zoom controls, tap-to-pin coordinates for PG Owners, and one-tap handoff to Apple/Google Maps — requiring zero external tile API keys.
4. **Roommate Finder & Visit Booking (`src/components/RoommateFinderModal.tsx`):** Users can browse lifestyle-matched roommate seekers, post their own anonymized roommate card, and schedule PG visit enquiries with preferred time slots.
5. **Haptic Feedback & Adaptive Dark/Light Theme:** Tactile `expo-haptics` feedback on interactions, resident ratings & reviews, fullscreen photo lightbox, and Share PG integration.

---

## 5. Build & Verification Notes
- **Android APK:** Built natively via Gradle (`assembleRelease`) from the Expo-prebuild Android project.
- **iOS IPA Note:** Per Apple platform requirements, compiling and signing an `.ipa` binary requires macOS with Xcode and an Apple Developer account. The complete React Native + iOS configuration (`app.json` bundle identifier `com.pgi.pgapp` and iOS permissions) is included in the source repository and ready to build on macOS or via `eas build --platform ios`.
