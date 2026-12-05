# Ask the Stars — Astrology Consultation App

Ask the Stars is an astrology consultation app concept with both a Flutter mobile implementation and a React/TypeScript web preview. The project includes onboarding, a home experience, astrologer discovery, Kundli views, notifications, profile settings and wallet screens.

> **Disclaimer:** Astrology content is provided for personal interest and entertainment. It should not be treated as scientific, medical, legal or financial advice.

## Features

- Welcome and consent/onboarding screens.
- Home dashboard and astrology content.
- Astrologer discovery and consultation UI.
- Kundli screen and astrology-related data presentation.
- Wallet and profile screens.
- Notifications and consultation dialogs.
- Shared visual components and zodiac graphics.
- Basic analytics and crash-reporting service abstractions.
- Flutter localization strings and mock data.

## Implementations

### Flutter app

The mobile app is under `flutter_app/` and uses Dart/Flutter. It includes screens, widgets, state controllers and service abstractions.

### Web preview

The repository root contains a Vite-based React/TypeScript interface under `src/`, with components mirroring the app's major user journeys.

## Technology stack

- Flutter and Dart
- React 19 and TypeScript
- Vite
- Material/Cupertino icons
- Google Fonts
- Shared Preferences
- Flutter Local Notifications
- Share Plus
- Motion and Lucide React (web)

## Repository structure

```text
.
├── flutter_app/
│   ├── lib/
│   │   ├── screens/
│   │   ├── services/
│   │   ├── state/
│   │   └── widgets/
│   └── pubspec.yaml
├── src/
│   ├── components/
│   ├── data/
│   ├── services/
│   └── utils/
├── package.json
└── README.md
```

## Run the Flutter app

### Prerequisites

- Flutter SDK (Dart SDK constraint: >=3.3.0 and <4.0.0)
- Android Studio / Xcode or a configured emulator/device

### Setup

```bash
cd flutter_app
flutter pub get
flutter run
```

Run Flutter tests (if test files are added/configured):

```bash
flutter test
```

## Run the web preview

From the repository root:

```bash
npm install
npm run dev
```

The Vite development server is configured for port 3000. Open the URL shown in the terminal.

Build the web app:

```bash
npm run build
npm run preview
```

## Project status

The repository includes UI flows and mock data. Before treating it as a production consultation service, implement and document secure authentication, real backend integrations, payment processing, consent management, notification permissions, privacy controls and robust error handling.

## Future improvements

- Add mobile screenshots and a web demo.
- Document supported locales and localization workflow.
- Add widget, unit and integration tests.
- Replace mock consultation and wallet flows with secure backend services where intended.

## License

No license file is currently included.
