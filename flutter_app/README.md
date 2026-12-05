# Ask the Stars (Flutter)

A cross-platform Android & iOS astrology consultation app built with Flutter, Material 3, `google_fonts`, and `shared_preferences`.

## Run on Android and iOS

1. Install Flutter SDK (`flutter doctor`) and confirm Android Studio / Xcode are configured.
2. Create a fresh Flutter project or copy `lib/main.dart` and `pubspec.yaml` into your project:
   ```bash
   flutter create ask_the_stars
   cd ask_the_stars
   ```
3. Replace `pubspec.yaml` and `lib/main.dart` with the files in this folder, then install packages:
   ```bash
   flutter pub get
   ```
4. **Android:** Start an Android emulator (or enable USB debugging on a device) and run:
   ```bash
   flutter run -d android
   ```
5. **iOS (macOS only):** Install CocoaPods (`cd ios && pod install && cd ..`), open the iOS Simulator, and run:
   ```bash
   flutter run -d ios
   ```

## Upgrading to Real Astrologers & Payments

- **Backend & Real-Time Consultations:** Replace `kSampleAstrologers` with Firestore / Supabase streams or a REST API, and integrate WebSockets, Agora, or Stream Chat/Video SDK for live audio/video/chat sessions.
- **Authentication:** Add Firebase Auth or Supabase Auth (Apple Sign-In is required on iOS if offering third-party social login).
- **Payments & Wallet:** Integrate `flutter_stripe` or Razorpay for wallet top-ups, or Apple/Google In-App Purchases (`in_app_purchase`) for digital consultation credits to comply with App Store & Play Store policies.
- **Ephemeris / Kundli Engine:** Connect a real astronomical ephemeris backend (e.g., Swiss Ephemeris / Prokerala / AstroAPI) in `KundliTab` instead of the deterministic placeholder placements.
