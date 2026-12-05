export const PUBSPEC_YAML_CODE = `name: ask_the_stars
description: Ask the Stars — A mystical astrology consultation app for Android and iOS.
publish_to: "none"
version: 1.0.0+1

environment:
  sdk: ">=3.3.0 <4.0.0"

dependencies:
  flutter:
    sdk: flutter
  cupertino_icons: ^1.0.8
  google_fonts: ^6.2.1
  shared_preferences: ^2.3.3
  share_plus: ^10.1.2
  flutter_local_notifications: ^18.0.1
  intl: ^0.19.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^4.0.0

flutter:
  uses-material-design: true`;

export const ANDROID_IOS_STEPS: ReadonlyArray<{ title: string; detail: string; command?: string }> = [
  {
    title: '1. Verify Flutter SDK & Toolchains',
    detail: 'Ensure Flutter 3.19+ is installed alongside Android Studio (for Android) and Xcode (on macOS for iOS).',
    command: 'flutter doctor',
  },
  {
    title: '2. Copy Modular lib/ & pubspec.yaml',
    detail: 'Include lib/main.dart, lib/mock_data.dart, lib/l10n/, lib/services/, lib/state/, lib/widgets/, and lib/screens/.',
    command: 'flutter create ask_the_stars && cd ask_the_stars',
  },
  {
    title: '3. Install Dependencies',
    detail: 'Fetch google_fonts, shared_preferences, share_plus, flutter_local_notifications, and intl.',
    command: 'flutter pub get',
  },
  {
    title: '4. Run on Android & iOS',
    detail: 'Launch an Android Emulator or iOS Simulator (run pod install inside ios/ first on macOS).',
    command: 'flutter run',
  },
];

export const PRODUCTION_ROADMAP: ReadonlyArray<{ area: string; change: string }> = [
  {
    area: 'Firebase Analytics & Crashlytics',
    change:
      'Replace placeholder hooks in lib/services/analytics_service.dart and lib/services/crash_service.dart with firebase_analytics and firebase_crashlytics initialization.',
  },
  {
    area: 'Real Verification, Reviews & Backend Auth',
    change:
      'Replace mock_data.dart verified flags, sample reviews, and local storage with KYC astrologer verification, moderated Firestore reviews, and Firebase Phone Auth.',
  },
  {
    area: 'Real Refund Processing & Payments',
    change:
      'Connect session problem reports to a support ticket backend and Razorpay/Stripe refund APIs, alongside Monthly Plus billing and server-verified promo codes.',
  },
  {
    area: 'Real Notifications',
    change:
      'Connect flutter_local_notifications zonedSchedule with timezone package + Firebase Cloud Messaging (FCM) for live astrologer online alerts and scheduled daily horoscope pushes.',
  },
  {
    area: 'Final Legal Text & Compliance',
    change:
      'Replace placeholder copy in Terms & Conditions, Privacy Policy, Refund Policy, Birth Consent, and Disclaimers with counsel-approved legal text before store submission.',
  },
];
