import 'dart:convert';
import 'dart:io';
import 'dart:math' as math;
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../mock_data.dart';
import '../services/analytics_service.dart';

enum AppThemePreset { cosmicNight, royalGold, mysticRose, oceanAurora }

enum AppFontStyle { modern, classic, elegant }

enum ParticleStyle { stars, goldenDust, petals, aurora }

enum AstrologerSortOption { onlineFirst, topRated, priceLowToHigh }

enum HoroscopePeriod { today, tomorrow, weekly }

class ThemePresetConfig {
  final AppThemePreset id;
  final String name;
  final String tagline;
  final Color defaultAccent;
  final List<Color> darkGradient;
  final List<Color> lightGradient;
  final Color darkSurface;
  final Color lightSurface;
  final ParticleStyle particleStyle;

  const ThemePresetConfig({
    required this.id,
    required this.name,
    required this.tagline,
    required this.defaultAccent,
    required this.darkGradient,
    required this.lightGradient,
    required this.darkSurface,
    required this.lightSurface,
    required this.particleStyle,
  });
}

const Map<AppThemePreset, ThemePresetConfig> kThemePresets = {
  AppThemePreset.cosmicNight: ThemePresetConfig(
    id: AppThemePreset.cosmicNight,
    name: 'Cosmic Night',
    tagline: 'Deep navy & astral violet with drifting starlight',
    defaultAccent: Color(0xFFE5B95C),
    darkGradient: [Color(0xFF070A19), Color(0xFF1A1138), Color(0xFF0C142B)],
    lightGradient: [Color(0xFFF3F4FA), Color(0xFFE8E4F7), Color(0xFFF7F7FC)],
    darkSurface: Color(0xFF141833),
    lightSurface: Color(0xFFFFFFFF),
    particleStyle: ParticleStyle.stars,
  ),
  AppThemePreset.royalGold: ThemePresetConfig(
    id: AppThemePreset.royalGold,
    name: 'Royal Gold',
    tagline: 'Obsidian black & burnished gold with golden dust',
    defaultAccent: Color(0xFFD4AF37),
    darkGradient: [Color(0xFF060608), Color(0xFF17130A), Color(0xFF0A0907)],
    lightGradient: [Color(0xFFFAF7EF), Color(0xFFF3EBD8), Color(0xFFFCF9F2)],
    darkSurface: Color(0xFF16130D),
    lightSurface: Color(0xFFFFFFFF),
    particleStyle: ParticleStyle.goldenDust,
  ),
  AppThemePreset.mysticRose: ThemePresetConfig(
    id: AppThemePreset.mysticRose,
    name: 'Mystic Rose',
    tagline: 'Warm cream, rose gold & soft blush petals',
    defaultAccent: Color(0xFFC87D87),
    darkGradient: [Color(0xFF1D1016), Color(0xFF2D1720), Color(0xFF160C11)],
    lightGradient: [Color(0xFFFDF6F4), Color(0xFFFBE9EB), Color(0xFFF9EFEA)],
    darkSurface: Color(0xFF26161D),
    lightSurface: Color(0xFFFFFBFA),
    particleStyle: ParticleStyle.petals,
  ),
  AppThemePreset.oceanAurora: ThemePresetConfig(
    id: AppThemePreset.oceanAurora,
    name: 'Ocean Aurora',
    tagline: 'Deep sea teal & emerald aurora light-waves',
    defaultAccent: Color(0xFF3FD6B5),
    darkGradient: [Color(0xFF03171D), Color(0xFF083536), Color(0xFF052029)],
    lightGradient: [Color(0xFFF0FAF8), Color(0xFFDFF4EE), Color(0xFFF4FBFB)],
    darkSurface: Color(0xFF0A262B),
    lightSurface: Color(0xFFFFFFFF),
    particleStyle: ParticleStyle.aurora,
  ),
};

const List<Color> kAccentPalette = [
  Color(0xFFE5B95C),
  Color(0xFFD4AF37),
  Color(0xFFC87D87),
  Color(0xFF3FD6B5),
  Color(0xFF8B7CF6),
  Color(0xFF56A8F5),
  Color(0xFFF08A5D),
  Color(0xFFE06C9F),
];

/// Placeholder wrapper around flutter_local_notifications for future push & scheduled alerts.
class NotificationService {
  final FlutterLocalNotificationsPlugin _plugin =
      FlutterLocalNotificationsPlugin();
  bool _initialized = false;

  Future<void> initializePlaceholder() async {
    if (_initialized) return;
    const androidInit = AndroidInitializationSettings('@mipmap/ic_launcher');
    const iosInit = DarwinInitializationSettings();
    const initSettings =
        InitializationSettings(android: androidInit, iOS: iosInit);
    try {
      await _plugin.initialize(initSettings);
      _initialized = true;
    } catch (_) {
      // Safe fallback in environments without native platform channels
    }
  }

  Future<void> scheduleDailyHoroscopePlaceholder(TimeOfDay time) async {
    // Replace with zonedSchedule + real timezone plugin in production.
    debugPrint(
      'Placeholder: Daily horoscope reminder set for ${time.hour}:${time.minute.toString().padLeft(2, '0')}',
    );
  }
}

class AppSettingsController extends ChangeNotifier {
  static const _kThemeKey = 'ask_stars_theme';
  static const _kDarkModeKey = 'ask_stars_dark_mode';
  static const _kAccentKey = 'ask_stars_accent_color';
  static const _kFontKey = 'ask_stars_font_style';

  final SharedPreferences _prefs;

  late AppThemePreset _themePreset;
  late bool _isDarkMode;
  late Color _accentColor;
  late AppFontStyle _fontStyle;

  AppSettingsController(this._prefs) {
    final savedTheme = _prefs.getString(_kThemeKey);
    _themePreset = AppThemePreset.values.firstWhere(
      (e) => e.name == savedTheme,
      orElse: () => AppThemePreset.cosmicNight,
    );
    _isDarkMode =
        _prefs.getBool(_kDarkModeKey) ?? (_themePreset != AppThemePreset.mysticRose);
    final savedAccent = _prefs.getInt(_kAccentKey);
    _accentColor =
        savedAccent != null ? Color(savedAccent) : currentPreset.defaultAccent;
    final savedFont = _prefs.getString(_kFontKey);
    _fontStyle = AppFontStyle.values.firstWhere(
      (e) => e.name == savedFont,
      orElse: () => _themePreset == AppThemePreset.royalGold
          ? AppFontStyle.classic
          : AppFontStyle.modern,
    );
  }

  AppThemePreset get themePreset => _themePreset;
  ThemePresetConfig get currentPreset => kThemePresets[_themePreset]!;
  bool get isDarkMode => _isDarkMode;
  Color get accentColor => _accentColor;
  AppFontStyle get fontStyle => _fontStyle;

  List<Color> get backgroundGradient =>
      _isDarkMode ? currentPreset.darkGradient : currentPreset.lightGradient;

  Color get cardSurface =>
      _isDarkMode ? currentPreset.darkSurface : currentPreset.lightSurface;

  void setThemePreset(AppThemePreset preset) {
    _themePreset = preset;
    _accentColor = kThemePresets[preset]!.defaultAccent;
    if (preset == AppThemePreset.royalGold) {
      _fontStyle = AppFontStyle.classic;
      _isDarkMode = true;
    } else if (preset == AppThemePreset.mysticRose) {
      _isDarkMode = false;
    } else {
      _isDarkMode = true;
    }
    _prefs.setString(_kThemeKey, _themePreset.name);
    _prefs.setInt(_kAccentKey, _accentColor.toARGB32());
    _prefs.setBool(_kDarkModeKey, _isDarkMode);
    _prefs.setString(_kFontKey, _fontStyle.name);
    notifyListeners();
  }

  void toggleDarkMode(bool value) {
    _isDarkMode = value;
    _prefs.setBool(_kDarkModeKey, _isDarkMode);
    notifyListeners();
  }

  void setAccentColor(Color color) {
    _accentColor = color;
    _prefs.setInt(_kAccentKey, _accentColor.toARGB32());
    notifyListeners();
  }

  void setFontStyle(AppFontStyle style) {
    _fontStyle = style;
    _prefs.setString(_kFontKey, _fontStyle.name);
    notifyListeners();
  }

  TextTheme buildTextTheme(TextTheme base) {
    switch (_fontStyle) {
      case AppFontStyle.modern:
        return GoogleFonts.plusJakartaSansTextTheme(base);
      case AppFontStyle.classic:
        final serifBody = GoogleFonts.sourceSerif4TextTheme(base);
        return serifBody.copyWith(
          displayLarge:
              GoogleFonts.playfairDisplay(textStyle: serifBody.displayLarge),
          displayMedium:
              GoogleFonts.playfairDisplay(textStyle: serifBody.displayMedium),
          headlineLarge:
              GoogleFonts.playfairDisplay(textStyle: serifBody.headlineLarge),
          headlineMedium:
              GoogleFonts.playfairDisplay(textStyle: serifBody.headlineMedium),
          titleLarge:
              GoogleFonts.playfairDisplay(textStyle: serifBody.titleLarge),
        );
      case AppFontStyle.elegant:
        final elegantBody = GoogleFonts.cormorantGaramondTextTheme(base);
        return elegantBody.copyWith(
          displayLarge: GoogleFonts.greatVibes(
            textStyle: elegantBody.displayLarge?.copyWith(fontSize: 48),
          ),
          displayMedium: GoogleFonts.greatVibes(
            textStyle: elegantBody.displayMedium?.copyWith(fontSize: 38),
          ),
          headlineLarge: GoogleFonts.greatVibes(
            textStyle: elegantBody.headlineLarge?.copyWith(fontSize: 34),
          ),
          headlineMedium: GoogleFonts.cormorantGaramond(
            textStyle:
                elegantBody.headlineMedium?.copyWith(fontWeight: FontWeight.w700),
          ),
        );
    }
  }

  ThemeData buildThemeData() {
    final brightness = _isDarkMode ? Brightness.dark : Brightness.light;
    final colorScheme = ColorScheme.fromSeed(
      seedColor: _accentColor,
      brightness: brightness,
      primary: _accentColor,
      surface: cardSurface,
    );
    final base = ThemeData(
      useMaterial3: true,
      brightness: brightness,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: Colors.transparent,
    );
    return base.copyWith(
      textTheme: buildTextTheme(base.textTheme),
      cardTheme: CardThemeData(
        color: cardSurface.withValues(alpha: _isDarkMode ? 0.85 : 0.92),
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: BorderSide(
            color: _accentColor.withValues(alpha: _isDarkMode ? 0.22 : 0.25),
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: cardSurface.withValues(alpha: _isDarkMode ? 0.72 : 0.9),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide(color: _accentColor.withValues(alpha: 0.3)),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide(
            color:
                (_isDarkMode ? Colors.white : Colors.black).withValues(alpha: 0.14),
          ),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide(color: _accentColor, width: 1.6),
        ),
      ),
    );
  }
}

class AppSessionController extends ChangeNotifier {
  static const _kBalanceKey = 'ask_stars_wallet_balance_inr';
  static const _kTransactionsKey = 'ask_stars_transactions_v1';
  static const _kConsultationsKey = 'ask_stars_consultations_v1';
  static const _kBirthProfilesKey = 'ask_stars_birth_profiles_v1';
  static const _kActiveBirthProfileKey = 'ask_stars_active_birth_profile_v1';
  static const _kOfferDismissedKey = 'ask_stars_offer_dismissed';
  static const _kUserNameKey = 'ask_stars_user_name';
  static const _kUserEmailKey = 'ask_stars_user_email';
  static const _kUserPhoneKey = 'ask_stars_user_phone';
  static const _kPhotoLabelKey = 'ask_stars_photo_label';
  static const _kUserLanguageKey = 'ask_stars_app_language';
  static const _kInterestsKey = 'ask_stars_guidance_interests';
  static const _kFavouritesKey = 'ask_stars_favourites';
  static const _kFollowedKey = 'ask_stars_followed';
  static const _kBlockedKey = 'ask_stars_blocked';
  static const _kReportedKey = 'ask_stars_reported';
  static const _kScheduledKey = 'ask_stars_scheduled';
  static const _kMonthlyPlusKey = 'ask_stars_monthly_plus';
  static const _kUsedFirstCouponKey = 'ask_stars_used_first50';
  static const _kReferralMinutesKey = 'ask_stars_referral_minutes';
  static const _kChatAlertsKey = 'ask_stars_notif_chat';
  static const _kOfferAlertsKey = 'ask_stars_notif_offer';
  static const _kHoroscopeTimeKey = 'ask_stars_notif_horoscope_time';
  static const _kDeletionRequestedKey = 'ask_stars_deletion_requested';
  static const _kIsUnder18Key = 'ask_stars_is_under_18';
  static const _kBirthConsentKey = 'ask_stars_birth_consent';
  static const _kFirstRechargeLoggedKey = 'ask_stars_first_recharge_logged';
  static const _kOfflineCacheKey = 'ask_stars_offline_cache_v1';

  final SharedPreferences _prefs;
  final NotificationService notificationsService;

  late int _walletBalanceInr;
  late List<WalletTransaction> _transactions;
  late List<ConsultationRecord> _consultations;
  late List<BirthProfile> _birthProfiles;
  late String _activeBirthProfileId;
  late bool _offerBannerDismissed;
  late String _userName;
  late String _userEmail;
  late String _userPhone;
  late String _profilePhotoLabel;
  late String _appLanguage;
  late List<String> _guidanceInterests;
  late List<String> _favouriteIds;
  late List<String> _followedIds;
  late List<String> _blockedIds;
  late List<String> _reportedIds;
  late List<ScheduledBooking> _scheduledBookings;
  late List<AppNotificationItem> _notifications;
  late bool _chatAlertsEnabled;
  late bool _offerAlertsEnabled;
  late String _horoscopeReminderTime;
  late bool _monthlyPlusSubscribed;
  late bool _usedFirstCoupon;
  late int _referralMinutesEarned;
  late bool _accountDeletionRequested;
  late bool _isUnder18;
  late bool _birthConsentAccepted;
  late bool _firstRechargeLogged;
  late OfflineContentCache _offlineCache;
  final Set<String> _reportedMessageIds = {};
  bool _isOffline = false;

  AppSessionController(this._prefs, {NotificationService? notificationsService})
      : notificationsService = notificationsService ?? NotificationService() {
    _walletBalanceInr = _prefs.getInt(_kBalanceKey) ?? 80;
    _offerBannerDismissed = _prefs.getBool(_kOfferDismissedKey) ?? false;
    _userName = _prefs.getString(_kUserNameKey) ?? 'Aarav Mehta';
    _userEmail = _prefs.getString(_kUserEmailKey) ?? 'aarav.mehta@example.com';
    _userPhone = _prefs.getString(_kUserPhoneKey) ?? '+91 98765 43210';
    _profilePhotoLabel = _prefs.getString(_kPhotoLabelKey) ?? 'Solar Crest';
    _appLanguage = _prefs.getString(_kUserLanguageKey) ?? 'English';
    _guidanceInterests =
        _prefs.getStringList(_kInterestsKey) ?? ['Career', 'Love'];
    _favouriteIds = _prefs.getStringList(_kFavouritesKey) ?? ['a1'];
    _followedIds = _prefs.getStringList(_kFollowedKey) ?? ['a1', 'a4'];
    _blockedIds = _prefs.getStringList(_kBlockedKey) ?? [];
    _reportedIds = _prefs.getStringList(_kReportedKey) ?? [];
    _chatAlertsEnabled = _prefs.getBool(_kChatAlertsKey) ?? true;
    _offerAlertsEnabled = _prefs.getBool(_kOfferAlertsKey) ?? true;
    _horoscopeReminderTime = _prefs.getString(_kHoroscopeTimeKey) ?? '08:00';
    _monthlyPlusSubscribed = _prefs.getBool(_kMonthlyPlusKey) ?? false;
    _usedFirstCoupon = _prefs.getBool(_kUsedFirstCouponKey) ?? false;
    _referralMinutesEarned = _prefs.getInt(_kReferralMinutesKey) ?? 6;
    _accountDeletionRequested =
        _prefs.getBool(_kDeletionRequestedKey) ?? false;
    _isUnder18 = _prefs.getBool(_kIsUnder18Key) ?? false;
    _birthConsentAccepted = _prefs.getBool(_kBirthConsentKey) ?? false;
    _firstRechargeLogged = _prefs.getBool(_kFirstRechargeLoggedKey) ?? false;
    _notifications = List<AppNotificationItem>.from(kInitialNotifications);

    final rawTx = _prefs.getString(_kTransactionsKey);
    _transactions = rawTx != null
        ? (jsonDecode(rawTx) as List<dynamic>)
            .map((e) => WalletTransaction.fromJson(e as Map<String, dynamic>))
            .toList()
        : List<WalletTransaction>.from(kInitialTransactions);

    final rawConsult = _prefs.getString(_kConsultationsKey);
    _consultations = rawConsult != null
        ? (jsonDecode(rawConsult) as List<dynamic>)
            .map((e) => ConsultationRecord.fromJson(e as Map<String, dynamic>))
            .toList()
        : List<ConsultationRecord>.from(kInitialConsultations);

    final rawProfiles = _prefs.getString(_kBirthProfilesKey);
    _birthProfiles = rawProfiles != null
        ? (jsonDecode(rawProfiles) as List<dynamic>)
            .map((e) => BirthProfile.fromJson(e as Map<String, dynamic>))
            .toList()
        : List<BirthProfile>.from(kInitialBirthProfiles);
    _activeBirthProfileId =
        _prefs.getString(_kActiveBirthProfileKey) ?? _birthProfiles.first.id;

    final rawScheduled = _prefs.getString(_kScheduledKey);
    _scheduledBookings = rawScheduled != null
        ? (jsonDecode(rawScheduled) as List<dynamic>)
            .map((e) => ScheduledBooking.fromJson(e as Map<String, dynamic>))
            .toList()
        : List<ScheduledBooking>.from(kInitialScheduledBookings);

    final rawOffline = _prefs.getString(_kOfflineCacheKey);
    if (rawOffline != null) {
      _offlineCache = OfflineContentCache.fromJson(
        jsonDecode(rawOffline) as Map<String, dynamic>,
      );
    } else {
      _offlineCache = OfflineContentCache(
        panchangDateLabel: kDailyPanchang.dateLabel,
        panchangTithi: kDailyPanchang.tithi,
        panchangNakshatra: kDailyPanchang.nakshatra,
        panchangYoga: kDailyPanchang.yoga,
        panchangKaran: kDailyPanchang.karan,
        panchangSunrise: kDailyPanchang.sunrise,
        panchangSunset: kDailyPanchang.sunset,
        cachedTodayHoroscopes: {
          for (final s in kZodiacSigns) s.id: s.todayHoroscope,
        },
        lastUpdatedLabel: 'Today, 09:00 AM',
      );
      _prefs.setString(_kOfflineCacheKey, jsonEncode(_offlineCache.toJson()));
    }
    checkNetworkConnectivity();
  }

  int get walletBalanceInr => _walletBalanceInr;
  List<WalletTransaction> get transactions => List.unmodifiable(_transactions);
  List<ConsultationRecord> get consultations => List.unmodifiable(_consultations);
  List<BirthProfile> get birthProfiles => List.unmodifiable(_birthProfiles);
  BirthProfile get activeBirthProfile => _birthProfiles.firstWhere(
        (p) => p.id == _activeBirthProfileId,
        orElse: () => _birthProfiles.first,
      );
  bool get offerBannerDismissed => _offerBannerDismissed;
  String get userName => _userName;
  String get userEmail => _userEmail;
  String get userPhone => _userPhone;
  String get profilePhotoLabel => _profilePhotoLabel;
  String get appLanguage => _appLanguage;
  List<String> get guidanceInterests => List.unmodifiable(_guidanceInterests);
  List<String> get favouriteIds => List.unmodifiable(_favouriteIds);
  List<String> get followedIds => List.unmodifiable(_followedIds);
  List<String> get blockedIds => List.unmodifiable(_blockedIds);
  List<ScheduledBooking> get scheduledBookings =>
      List.unmodifiable(_scheduledBookings);
  List<AppNotificationItem> get notifications =>
      List.unmodifiable(_notifications);
  int get unreadNotificationCount =>
      _notifications.where((n) => n.unread).length;
  bool get chatAlertsEnabled => _chatAlertsEnabled;
  bool get offerAlertsEnabled => _offerAlertsEnabled;
  String get horoscopeReminderTime => _horoscopeReminderTime;
  bool get monthlyPlusSubscribed => _monthlyPlusSubscribed;
  bool get usedFirstCoupon => _usedFirstCoupon;
  int get referralMinutesEarned => _referralMinutesEarned;
  bool get accountDeletionRequested => _accountDeletionRequested;
  bool get isUnder18 => _isUnder18;
  bool get birthConsentAccepted => _birthConsentAccepted;
  bool get isOffline => _isOffline;
  OfflineContentCache get offlineCache => _offlineCache;

  List<AstrologerReview> reviewsForAstrologer(AstrologerProfile astro) {
    final added = kRuntimeAstrologerReviews[astro.id] ?? const [];
    return [...added, ...astro.reviews];
  }

  bool isMessageReported(String messageId) =>
      _reportedMessageIds.contains(messageId);

  List<AstrologerProfile> get astrologersSortedByInterests {
    final visible = kSampleAstrologers
        .where((a) => !_blockedIds.contains(a.id))
        .toList();
    visible.sort((a, b) {
      final scoreA =
          a.specialties.where((s) => _guidanceInterests.contains(s)).length;
      final scoreB =
          b.specialties.where((s) => _guidanceInterests.contains(s)).length;
      if (scoreA != scoreB) return scoreB.compareTo(scoreA);
      if (a.isOnline != b.isOnline) return a.isOnline ? -1 : 1;
      return b.rating.compareTo(a.rating);
    });
    return visible;
  }

  void completeOnboarding({
    required List<String> interests,
    required String phone,
    required String name,
    required String photoLabel,
    bool isUnder18 = false,
  }) {
    _guidanceInterests = interests.isEmpty ? ['Career'] : interests;
    _userPhone = phone.trim();
    if (name.trim().isNotEmpty) _userName = name.trim();
    _profilePhotoLabel = photoLabel;
    _isUnder18 = isUnder18;
    _prefs.setStringList(_kInterestsKey, _guidanceInterests);
    _prefs.setString(_kUserPhoneKey, _userPhone);
    _prefs.setString(_kUserNameKey, _userName);
    _prefs.setString(_kPhotoLabelKey, _profilePhotoLabel);
    _prefs.setBool(_kIsUnder18Key, _isUnder18);
    AnalyticsService.instance.logSignupCompleted(isAdult: !_isUnder18);
    notifyListeners();
  }

  void acceptBirthConsent() {
    _birthConsentAccepted = true;
    _prefs.setBool(_kBirthConsentKey, true);
    notifyListeners();
  }

  Future<void> checkNetworkConnectivity() async {
    if (kIsWeb) return;
    try {
      final result = await InternetAddress.lookup('example.com')
          .timeout(const Duration(seconds: 2));
      final connected = result.isNotEmpty && result.first.rawAddress.isNotEmpty;
      _isOffline = !connected;
      if (connected) {
        await refreshOfflineCache();
      }
    } catch (_) {
      _isOffline = true;
    }
    notifyListeners();
  }

  Future<void> refreshOfflineCache() async {
    final now = DateTime.now();
    final hh = now.hour.toString().padLeft(2, '0');
    final mm = now.minute.toString().padLeft(2, '0');
    _offlineCache = OfflineContentCache(
      panchangDateLabel: kDailyPanchang.dateLabel,
      panchangTithi: kDailyPanchang.tithi,
      panchangNakshatra: kDailyPanchang.nakshatra,
      panchangYoga: kDailyPanchang.yoga,
      panchangKaran: kDailyPanchang.karan,
      panchangSunrise: kDailyPanchang.sunrise,
      panchangSunset: kDailyPanchang.sunset,
      cachedTodayHoroscopes: {
        for (final s in kZodiacSigns) s.id: s.todayHoroscope,
      },
      lastUpdatedLabel: 'Today, $hh:$mm',
    );
    await _prefs.setString(_kOfflineCacheKey, jsonEncode(_offlineCache.toJson()));
    notifyListeners();
  }

  void setSimulatedOffline(bool offline) {
    _isOffline = offline;
    notifyListeners();
  }

  void dismissOfferBanner() {
    _offerBannerDismissed = true;
    _prefs.setBool(_kOfferDismissedKey, true);
    notifyListeners();
  }

  void toggleFavourite(String astrologerId) {
    if (_favouriteIds.contains(astrologerId)) {
      _favouriteIds.remove(astrologerId);
    } else {
      _favouriteIds.add(astrologerId);
    }
    _prefs.setStringList(_kFavouritesKey, _favouriteIds);
    notifyListeners();
  }

  void toggleFollow(String astrologerId) {
    if (_followedIds.contains(astrologerId)) {
      _followedIds.remove(astrologerId);
    } else {
      _followedIds.add(astrologerId);
    }
    _prefs.setStringList(_kFollowedKey, _followedIds);
    notifyListeners();
  }

  ScheduledBooking scheduleSession({
    required AstrologerProfile astrologer,
    required String date,
    required String time,
    required String topic,
  }) {
    final code = 'AST-${1000 + math.Random().nextInt(9000)}';
    final booking = ScheduledBooking(
      id: 'sched_${DateTime.now().millisecondsSinceEpoch}',
      bookingCode: code,
      astrologerId: astrologer.id,
      astrologerName: astrologer.name,
      date: date,
      time: time,
      topic: topic.isEmpty ? 'General Guidance' : topic,
    );
    _scheduledBookings = [booking, ..._scheduledBookings];
    _prefs.setString(
      _kScheduledKey,
      jsonEncode(_scheduledBookings.map((b) => b.toJson()).toList()),
    );
    notifyListeners();
    return booking;
  }

  void reportAstrologer(String astrologerId) {
    if (!_reportedIds.contains(astrologerId)) {
      _reportedIds.add(astrologerId);
      _prefs.setStringList(_kReportedKey, _reportedIds);
      notifyListeners();
    }
  }

  void blockAstrologer(String astrologerId) {
    if (!_blockedIds.contains(astrologerId)) {
      _blockedIds.add(astrologerId);
      _followedIds.remove(astrologerId);
      _favouriteIds.remove(astrologerId);
      _prefs.setStringList(_kBlockedKey, _blockedIds);
      _prefs.setStringList(_kFollowedKey, _followedIds);
      _prefs.setStringList(_kFavouritesKey, _favouriteIds);
      notifyListeners();
    }
  }

  void selectBirthProfile(String profileId) {
    _activeBirthProfileId = profileId;
    _prefs.setString(_kActiveBirthProfileKey, profileId);
    notifyListeners();
  }

  void addOrUpdateBirthProfile(BirthProfile profile) {
    final index = _birthProfiles.indexWhere((p) => p.id == profile.id);
    if (index >= 0) {
      _birthProfiles[index] = profile;
    } else {
      _birthProfiles = [..._birthProfiles, profile];
    }
    _activeBirthProfileId = profile.id;
    _prefs.setString(
      _kBirthProfilesKey,
      jsonEncode(_birthProfiles.map((p) => p.toJson()).toList()),
    );
    _prefs.setString(_kActiveBirthProfileKey, _activeBirthProfileId);
    notifyListeners();
  }

  CouponDefinition? validateCoupon(String rawCode) {
    final clean = rawCode.trim().toUpperCase();
    for (final c in kSampleCoupons) {
      if (c.code == clean) {
        if (c.firstRechargeOnly && _usedFirstCoupon) return null;
        return c;
      }
    }
    return null;
  }

  void rechargeWallet(RechargePack pack, {CouponDefinition? coupon}) {
    if (_isUnder18) return;
    _walletBalanceInr += pack.totalCredit;
    if (!_firstRechargeLogged) {
      _firstRechargeLogged = true;
      _prefs.setBool(_kFirstRechargeLoggedKey, true);
      AnalyticsService.instance.logFirstRecharge(amountInr: pack.amountInr);
    }
    if (coupon != null && coupon.code == 'FIRST50') {
      _usedFirstCoupon = true;
      _prefs.setBool(_kUsedFirstCouponKey, true);
    }
    final bonusNote = pack.bonusInr > 0 ? ' (+₹${pack.bonusInr} bonus)' : '';
    final couponNote = coupon != null ? ' · Coupon ${coupon.code}' : '';
    _transactions = [
      WalletTransaction(
        id: 'tx_${DateTime.now().millisecondsSinceEpoch}',
        title: 'Wallet Recharge ₹${pack.amountInr}',
        subtitle: '${pack.badgeLabel ?? 'Instant top-up'}$bonusNote$couponNote',
        amountInr: pack.totalCredit,
        isCredit: true,
        timestampLabel: 'Just now',
      ),
      ..._transactions,
    ];
    _persistWallet();
    notifyListeners();
  }

  void toggleMonthlyPlus() {
    _monthlyPlusSubscribed = !_monthlyPlusSubscribed;
    _prefs.setBool(_kMonthlyPlusKey, _monthlyPlusSubscribed);
    notifyListeners();
  }

  void recordReferralShare() {
    _referralMinutesEarned += 2;
    _prefs.setInt(_kReferralMinutesKey, _referralMinutesEarned);
    notifyListeners();
  }

  void giftConsultation(RechargePack pack, String recipientPhone) {
    _transactions = [
      WalletTransaction(
        id: 'tx_${DateTime.now().millisecondsSinceEpoch}',
        title: 'Gift Consultation ₹${pack.amountInr}',
        subtitle: 'Sent to $recipientPhone (mock)',
        amountInr: pack.amountInr,
        isCredit: false,
        timestampLabel: 'Just now',
      ),
      ..._transactions,
    ];
    _persistWallet();
    notifyListeners();
  }

  int deductAmount(int amountInr) {
    final actual = math.min(_walletBalanceInr, amountInr);
    _walletBalanceInr = math.max(0, _walletBalanceInr - actual);
    _persistWallet();
    notifyListeners();
    return actual;
  }

  void reportChatMessage(String messageId) {
    _reportedMessageIds.add(messageId);
    notifyListeners();
  }

  ConsultationRecord recordConsultation({
    required AstrologerProfile astrologer,
    required String channel,
    required int durationSeconds,
    required int amountDeductedInr,
    int? ratingGiven,
    String? ratingComment,
    String refundStatus = 'Not required',
  }) {
    final mins = math.max(1, (durationSeconds / 60).ceil());
    if (amountDeductedInr > 0) {
      _transactions = [
        WalletTransaction(
          id: 'tx_${DateTime.now().millisecondsSinceEpoch}',
          title: '$channel with ${astrologer.name}',
          subtitle: '$mins min consultation',
          amountInr: amountDeductedInr,
          isCredit: false,
          timestampLabel: 'Just now',
        ),
        ..._transactions,
      ];
    }
    final record = ConsultationRecord(
      id: 'hist_${DateTime.now().millisecondsSinceEpoch}',
      astrologerId: astrologer.id,
      astrologerName: astrologer.name,
      channel: channel,
      durationSeconds: durationSeconds,
      amountDeductedInr: amountDeductedInr,
      ratingGiven: ratingGiven,
      ratingComment: ratingComment?.trim().isEmpty == true ? null : ratingComment?.trim(),
      refundStatus: refundStatus,
      dateLabel: 'Just now',
    );
    _consultations = [record, ..._consultations];

    if (ratingGiven != null) {
      final list = kRuntimeAstrologerReviews.putIfAbsent(
        astrologer.id,
        () => <AstrologerReview>[],
      );
      list.insert(
        0,
        AstrologerReview(
          reviewerName: _userName,
          rating: ratingGiven,
          comment: (ratingComment != null && ratingComment.trim().isNotEmpty)
              ? ratingComment.trim()
              : 'Rated consultation $ratingGiven/5 stars.',
          dateLabel: 'Just now',
        ),
      );
      AnalyticsService.instance.logRatingSubmitted(
        astrologerId: astrologer.id,
        rating: ratingGiven,
      );
    }

    AnalyticsService.instance.logChatEnded(
      astrologerId: astrologer.id,
      durationSeconds: durationSeconds,
      amountDeductedInr: amountDeductedInr,
    );

    _persistWallet();
    _prefs.setString(
      _kConsultationsKey,
      jsonEncode(_consultations.map((c) => c.toJson()).toList()),
    );
    notifyListeners();
    return record;
  }

  void reportSessionProblem({
    required String consultationId,
    required String reason,
    required String details,
  }) {
    _consultations = _consultations.map((c) {
      if (c.id != consultationId) return c;
      return c.copyWith(
        refundStatus: 'Under review',
        problemReason: reason,
        problemDetails: details,
      );
    }).toList();
    _prefs.setString(
      _kConsultationsKey,
      jsonEncode(_consultations.map((c) => c.toJson()).toList()),
    );
    AnalyticsService.instance.logRefundRequested(
      consultationId: consultationId,
      reason: reason,
    );
    notifyListeners();
  }

  String buildUserDataExportText() {
    final buf = StringBuffer()
      ..writeln('Ask the Stars — Personal Data Export (Sample)')
      ..writeln('===========================================')
      ..writeln('Name: $_userName')
      ..writeln('Phone: $_userPhone')
      ..writeln('Email: $_userEmail')
      ..writeln('Language: $_appLanguage')
      ..writeln('Age 18+ Confirmed: ${_isUnder18 ? 'No (Under 18)' : 'Yes (18+)'}')
      ..writeln('Birth Details Consent Accepted: $_birthConsentAccepted')
      ..writeln('Guidance Interests: ${_guidanceInterests.join(', ')}')
      ..writeln('Wallet Balance: ₹$_walletBalanceInr')
      ..writeln('')
      ..writeln('Birth Profiles (${_birthProfiles.length}):');
    for (final p in _birthProfiles) {
      buf.writeln('- ${p.name} (${p.relation}): ${p.birthDate} ${p.birthTime} · ${p.birthPlace}');
    }
    buf.writeln('');
    buf.writeln('Consultations (${_consultations.length}):');
    for (final c in _consultations) {
      buf.writeln(
        '- ${c.astrologerName} [${c.channel}] · ₹${c.amountDeductedInr} · Refund: ${c.refundStatus}',
      );
    }
    return buf.toString();
  }

  void updateProfile({
    required String name,
    required String email,
    String? photoLabel,
  }) {
    _userName = name.trim();
    _userEmail = email.trim();
    if (photoLabel != null) {
      _profilePhotoLabel = photoLabel;
      _prefs.setString(_kPhotoLabelKey, _profilePhotoLabel);
    }
    _prefs.setString(_kUserNameKey, _userName);
    _prefs.setString(_kUserEmailKey, _userEmail);
    notifyListeners();
  }

  void setAppLanguage(String language) {
    _appLanguage = language;
    _prefs.setString(_kUserLanguageKey, language);
    notifyListeners();
  }

  void updateNotificationPrefs({
    bool? chatAlerts,
    bool? offerAlerts,
    String? horoscopeTime,
  }) {
    if (chatAlerts != null) {
      _chatAlertsEnabled = chatAlerts;
      _prefs.setBool(_kChatAlertsKey, chatAlerts);
    }
    if (offerAlerts != null) {
      _offerAlertsEnabled = offerAlerts;
      _prefs.setBool(_kOfferAlertsKey, offerAlerts);
    }
    if (horoscopeTime != null) {
      _horoscopeReminderTime = horoscopeTime;
      _prefs.setString(_kHoroscopeTimeKey, horoscopeTime);
    }
    notifyListeners();
  }

  void markAllNotificationsRead() {
    _notifications =
        _notifications.map((n) => n.copyWith(unread: false)).toList();
    notifyListeners();
  }

  void requestAccountDeletion() {
    _accountDeletionRequested = true;
    _prefs.setBool(_kDeletionRequestedKey, true);
    notifyListeners();
  }

  void _persistWallet() {
    _prefs.setInt(_kBalanceKey, _walletBalanceInr);
    _prefs.setString(
      _kTransactionsKey,
      jsonEncode(_transactions.map((t) => t.toJson()).toList()),
    );
  }
}
