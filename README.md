# Congressional TCG — Mobile (React Native)

Android-first companion app for [civic-dash.com](https://civic-dash.com). Full feature parity with the web app: browse bills, collect graded congress member cards, open loot packs, view rankings.

## Stack

- React Native 0.76.5 (Android-first, iOS later)
- React Navigation v6 (bottom tabs + stack)
- Amplify v6 — Cognito auth (same user pool as web)
- Reanimated 2 — UI-thread card animations
- react-native-linear-gradient
- react-native-view-shot + Share sheet (card sharing)
- PostHog — event analytics
- Axios — REST API (same Lambda endpoints as web)

## Prerequisites

- Node 20+
- Java 17 (JDK)
- Android Studio with Android SDK 34
- A device or emulator running Android 8+

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` and fill in values:

```
API_BASE_URL=https://api.civic-dash.com
COGNITO_USER_POOL_ID=us-east-1_XXXXX
COGNITO_CLIENT_ID=XXXXX
POSTHOG_KEY=phc_XXXXX
POSTHOG_HOST=https://us.i.posthog.com
```

## Running

```bash
# Start Metro bundler
npm start

# Android
npm run android
```

## Tests

```bash
npm test
```

## GitHub Secrets required for CI/CD

| Secret | Description |
|--------|-------------|
| `API_BASE_URL` | Lambda API base URL |
| `COGNITO_USER_POOL_ID` | Cognito pool ID |
| `COGNITO_CLIENT_ID` | Cognito app client ID |
| `POSTHOG_KEY` | PostHog API key |
| `POSTHOG_HOST` | PostHog host |
| `ANDROID_KEYSTORE_BASE64` | Base64-encoded release keystore |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias |
| `ANDROID_KEY_PASSWORD` | Key password |
| `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` | GCP service account for Play Console |

## Related repos

- [congressional-tcg](https://github.com/CRdouglas/congressional-tcg) — web app + backend monorepo
