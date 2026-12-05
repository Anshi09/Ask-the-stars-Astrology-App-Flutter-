/// Lightweight localized strings supporting English, Hindi, and Punjabi
/// across Home, Navigation, and Profile sections.
class AppStrings {
  final String navHome;
  final String navAstrologers;
  final String navKundli;
  final String navWallet;
  final String navProfile;
  final String homeTitle;
  final String panchangTitle;
  final String followingTitle;
  final String upcomingTitle;
  final String articlesTitle;
  final String profileTitle;
  final String notificationsLabel;
  final String chatHistoryLabel;
  final String helpCenterLabel;
  final String accountSettingsLabel;
  final String legalPagesLabel;
  final String languageLabel;
  final String logoutLabel;

  const AppStrings({
    required this.navHome,
    required this.navAstrologers,
    required this.navKundli,
    required this.navWallet,
    required this.navProfile,
    required this.homeTitle,
    required this.panchangTitle,
    required this.followingTitle,
    required this.upcomingTitle,
    required this.articlesTitle,
    required this.profileTitle,
    required this.notificationsLabel,
    required this.chatHistoryLabel,
    required this.helpCenterLabel,
    required this.accountSettingsLabel,
    required this.legalPagesLabel,
    required this.languageLabel,
    required this.logoutLabel,
  });

  static AppStrings of(String language) {
    switch (language) {
      case 'Hindi':
        return _hindi;
      case 'Punjabi':
        return _punjabi;
      default:
        return _english;
    }
  }

  static const _english = AppStrings(
    navHome: 'Home',
    navAstrologers: 'Astrologers',
    navKundli: 'Kundli',
    navWallet: 'Wallet',
    navProfile: 'Profile',
    homeTitle: 'Ask the Stars',
    panchangTitle: 'Daily Panchang',
    followingTitle: 'Following',
    upcomingTitle: 'Upcoming Scheduled Sessions',
    articlesTitle: 'Astrology Basics',
    profileTitle: 'Profile & Settings',
    notificationsLabel: 'Notifications',
    chatHistoryLabel: 'Chat History & Summaries',
    helpCenterLabel: 'Help & Contact Support',
    accountSettingsLabel: 'Account Settings',
    legalPagesLabel: 'Legal & Disclaimers',
    languageLabel: 'Language Setting',
    logoutLabel: 'Logout',
  );

  static const _hindi = AppStrings(
    navHome: 'होम',
    navAstrologers: 'ज्योतिषी',
    navKundli: 'कुंडली',
    navWallet: 'वॉलेट',
    navProfile: 'प्रोफ़ाइल',
    homeTitle: 'सितारों से पूछें',
    panchangTitle: 'दैनिक पंचांग',
    followingTitle: 'फ़ॉलो किए गए ज्योतिषी',
    upcomingTitle: 'आगामी निर्धारित सत्र',
    articlesTitle: 'ज्योतिष लेख',
    profileTitle: 'प्रोफ़ाइल और सेटिंग्स',
    notificationsLabel: 'सूचनाएं',
    chatHistoryLabel: 'चैट इतिहास और सारांश',
    helpCenterLabel: 'सहायता और संपर्क',
    accountSettingsLabel: 'खाता सेटिंग्स',
    legalPagesLabel: 'कानूनी और अस्वीकरण',
    languageLabel: 'भाषा चुनें',
    logoutLabel: 'लॉग आउट',
  );

  static const _punjabi = AppStrings(
    navHome: 'ਹੋਮ',
    navAstrologers: 'ਜੋਤਸ਼ੀ',
    navKundli: 'ਕੁੰਡਲੀ',
    navWallet: 'ਵਾਲਿਟ',
    navProfile: 'ਪ੍ਰੋਫ਼ਾਈਲ',
    homeTitle: 'ਤਾਰਿਆਂ ਨੂੰ ਪੁੱਛੋ',
    panchangTitle: 'ਰੋਜ਼ਾਨਾ ਪੰਚਾਂਗ',
    followingTitle: 'ਫਾਲੋ ਕੀਤੇ ਜੋਤਸ਼ੀ',
    upcomingTitle: 'ਆਉਣ ਵਾਲੇ ਸੈਸ਼ਨ',
    articlesTitle: 'ਜੋਤਿਸ਼ ਲੇਖ',
    profileTitle: 'ਪ੍ਰੋਫ਼ਾਈਲ ਅਤੇ ਸੈਟਿੰਗਾਂ',
    notificationsLabel: 'ਸੂਚਨਾਵਾਂ',
    chatHistoryLabel: 'ਚੈਟ ਇਤਿਹਾਸ ਅਤੇ ਸਾਰ',
    helpCenterLabel: 'ਮਦਦ ਅਤੇ ਸਪੋਰਟ',
    accountSettingsLabel: 'ਖਾਤਾ ਸੈਟਿੰਗਾਂ',
    legalPagesLabel: 'ਕਾਨੂੰਨੀ ਅਤੇ ਡਿਸਕਲੇਮਰ',
    languageLabel: 'ਭਾਸ਼ਾ ਚੁਣੋ',
    logoutLabel: 'ਲੌਗ ਆਉਟ',
  );
}
