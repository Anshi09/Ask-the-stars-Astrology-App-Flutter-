export type ThemePresetId = 'cosmicNight' | 'royalGold' | 'mysticRose' | 'oceanAurora';
export type FontStyleId = 'modern' | 'classic' | 'elegant';
export type ParticleStyle = 'stars' | 'goldenDust' | 'petals' | 'aurora';
export type AppTabId = 'home' | 'astrologers' | 'kundli' | 'wallet' | 'profile';
export type AppLanguage = 'English' | 'Hindi' | 'Punjabi';
export type GuidanceInterest =
  | 'Love'
  | 'Career'
  | 'Health'
  | 'Finance'
  | 'Family'
  | 'Spiritual';
export type AstrologerCategory =
  | 'All'
  | 'Love'
  | 'Career'
  | 'Health'
  | 'Finance'
  | 'Vedic'
  | 'Tarot';
export type AstrologerLanguage = 'All' | 'Hindi' | 'English' | 'Punjabi';
export type AstrologerSortBy = 'onlineFirst' | 'topRated' | 'priceLowToHigh';
export type HoroscopePeriod = 'today' | 'tomorrow' | 'weekly';
export type FamilyRelation = 'Self' | 'Spouse' | 'Child' | 'Parent';

export interface ZodiacSign {
  id: string;
  name: string;
  symbol: string;
  dateRange: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  rulingPlanet: string;
  shortTrait: string;
  horoscope: string;
  tomorrowHoroscope: string;
  weeklyHoroscope: string;
  luckyNumber: number;
  luckyColor: string;
  compatibility: string;
}

export interface AstrologerReview {
  reviewerName: string;
  rating: number;
  comment: string;
  dateLabel: string;
}

export type RefundStatus = 'Not required' | 'Under review' | 'Refunded';

export type SessionProblemReason = 'No reply' | 'Call dropped' | 'Poor quality' | 'Other';

export const SESSION_PROBLEM_REASONS: ReadonlyArray<SessionProblemReason> = [
  'No reply',
  'Call dropped',
  'Poor quality',
  'Other',
];

export interface AstrologerProfile {
  id: string;
  name: string;
  specialties: ReadonlyArray<Exclude<AstrologerCategory, 'All'>>;
  languages: ReadonlyArray<Exclude<AstrologerLanguage, 'All'>>;
  yearsExperience: number;
  isVerified: boolean;
  totalSessions: number;
  rating: number;
  reviews: number;
  pricePerMinute: number; // INR (₹)
  isOnline: boolean;
  about: string;
  reviewList: ReadonlyArray<AstrologerReview>;
}

export interface RechargePack {
  id: string;
  amountInr: number;
  bonusInr: number;
  badgeLabel?: string;
}

export interface WalletTransaction {
  id: string;
  title: string;
  subtitle: string;
  amountInr: number;
  isCredit: boolean;
  timestampLabel: string;
}

export interface ConsultationRecord {
  id: string;
  astrologerId: string;
  astrologerName: string;
  channel: 'Chat' | 'Call';
  durationSeconds: number;
  amountDeductedInr: number;
  ratingGiven?: number;
  ratingComment?: string;
  refundStatus?: RefundStatus;
  problemReason?: string;
  problemDetails?: string;
  dateLabel: string;
}

export interface OfflineContentCache {
  panchang: PanchangInfo;
  cachedTodayHoroscopes: Record<string, string>;
  lastUpdatedLabel: string;
}

export interface ScheduledBooking {
  id: string;
  bookingCode: string;
  astrologerId: string;
  astrologerName: string;
  date: string;
  time: string;
  topic: string;
}

export interface BirthProfile {
  id: string;
  relation: FamilyRelation;
  name: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
}

export interface NotificationItem {
  id: string;
  type: 'chat' | 'horoscope' | 'offer';
  title: string;
  body: string;
  timeLabel: string;
  unread: boolean;
}

export interface PanchangInfo {
  dateLabel: string;
  tithi: string;
  nakshatra: string;
  yoga: string;
  karan: string;
  sunrise: string;
  sunset: string;
}

export interface AstrologyArticle {
  id: string;
  title: string;
  readTime: string;
  category: string;
  summary: string;
  body: ReadonlyArray<string>;
}

export interface RemedyItem {
  planet: string;
  gemstone: string;
  metal: string;
  day: string;
  guidance: string;
}

export interface CouponDefinition {
  code: string;
  discountPercent: number;
  firstRechargeOnly: boolean;
  description: string;
}

export interface LegalDocument {
  id: 'terms' | 'privacy' | 'refund' | 'disclaimer';
  title: string;
  sections: ReadonlyArray<string>;
}

export interface ThemePreset {
  id: ThemePresetId;
  name: string;
  tagline: string;
  defaultAccent: string;
  defaultDarkMode: boolean;
  defaultFontStyle: FontStyleId;
  particleStyle: ParticleStyle;
  dark: {
    bgStart: string;
    bgMid: string;
    bgEnd: string;
    surface: string;
    surfaceMuted: string;
    textPrimary: string;
    textMuted: string;
    border: string;
  };
  light: {
    bgStart: string;
    bgMid: string;
    bgEnd: string;
    surface: string;
    surfaceMuted: string;
    textPrimary: string;
    textMuted: string;
    border: string;
  };
}

export const INTRO_SLIDES: ReadonlyArray<{
  title: string;
  subtitle: string;
}> = [
  {
    title: 'Connect with Trusted Astrologers',
    subtitle: 'Browse Vedic, Tarot, Career, and Relationship specialists anytime.',
  },
  {
    title: 'Daily Panchang & Birth Charts',
    subtitle: 'Track daily planetary timings and multi-profile Kundli insights.',
  },
  {
    title: 'Transparent Wallet & Scheduling',
    subtitle: 'Pay per minute only while chatting, or book sessions in advance.',
  },
];

export const GUIDANCE_INTERESTS: ReadonlyArray<GuidanceInterest> = [
  'Love',
  'Career',
  'Health',
  'Finance',
  'Family',
  'Spiritual',
];

export const PROFILE_AVATAR_PRESETS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'leo', label: 'Solar Lion' },
  { id: 'pisces', label: 'Lunar Crescent' },
  { id: 'aries', label: 'Star Voyager' },
  { id: 'libra', label: 'Celestial Lotus' },
];

export const ASTROLOGER_CATEGORIES: ReadonlyArray<AstrologerCategory> = [
  'All',
  'Love',
  'Career',
  'Health',
  'Finance',
  'Vedic',
  'Tarot',
];

export const ASTROLOGER_LANGUAGES: ReadonlyArray<AstrologerLanguage> = [
  'All',
  'Hindi',
  'English',
  'Punjabi',
];

export const BIRTH_RELATION_OPTIONS: ReadonlyArray<FamilyRelation> = [
  'Self',
  'Spouse',
  'Child',
  'Parent',
];

export const RECHARGE_PACKS: ReadonlyArray<RechargePack> = [
  { id: 'pack_99', amountInr: 99, bonusInr: 0 },
  { id: 'pack_249', amountInr: 249, bonusInr: 50, badgeLabel: 'First recharge bonus' },
  { id: 'pack_499', amountInr: 499, bonusInr: 75 },
  { id: 'pack_999', amountInr: 999, bonusInr: 200 },
];

export const SAMPLE_COUPONS: ReadonlyArray<CouponDefinition> = [
  {
    code: 'FIRST50',
    discountPercent: 50,
    firstRechargeOnly: true,
    description: '50% off your first wallet recharge',
  },
  {
    code: 'WEEKEND10',
    discountPercent: 10,
    firstRechargeOnly: false,
    description: '10% instant discount on any pack',
  },
];

export const DAILY_PANCHANG: PanchangInfo = {
  dateLabel: 'Sample Panchang · Today',
  tithi: 'Shukla Paksha Panchami',
  nakshatra: 'Rohini (until 06:42 PM)',
  yoga: 'Saubhagya',
  karan: 'Bava',
  sunrise: '06:18 AM',
  sunset: '06:04 PM',
};

export const ASTROLOGY_ARTICLES: ReadonlyArray<AstrologyArticle> = [
  {
    id: 'art_houses',
    title: 'Understanding the 12 Houses in a Birth Chart',
    readTime: '4 min read',
    category: 'Vedic Basics',
    summary: 'How each house frames career, family, health, and personal purpose.',
    body: [
      'A North Indian Kundli organizes the sky at birth into twelve distinct houses anchored by the Ascendant (Lagna) at the top diamond.',
      'The 1st, 5th, and 9th houses form the Dharma trine representing vitality, creativity, and higher wisdom. Meanwhile, the 2nd, 6th, and 10th houses highlight wealth, daily routines, and vocation.',
      'Reading planetary transits alongside house rulers gives a balanced view of timing rather than isolated predictions.',
    ],
  },
  {
    id: 'art_moon',
    title: 'Moon Sign vs. Sun Sign: Why Both Matter',
    readTime: '3 min read',
    category: 'Chart Foundations',
    summary: 'Explore how lunar placement shapes emotional instincts and Dasha timing.',
    body: [
      'While Sun signs describe outer drive and seasonal identity, Vedic astrology places central focus on the Moon sign (Rashi) and Nakshatra.',
      'Your Moon degree determines the starting Vimshottari Mahadasha sequence and reveals how you process calm, stress, and close relationships.',
      'Checking both Moon and Ascendant readings provides a fuller daily perspective.',
    ],
  },
  {
    id: 'art_panchang',
    title: 'How to Read Daily Panchang Elements',
    readTime: '3 min read',
    category: 'Daily Practice',
    summary: 'A beginner guide to Tithi, Nakshatra, Yoga, Karan, and solar timings.',
    body: [
      'Panchang translates to five limbs of time: Tithi (lunar day), Vara (weekday), Nakshatra (lunar mansion), Yoga (luni-solar combination), and Karan (half-tithi).',
      'Many practitioners review sunrise and sunset anchors alongside Nakshatra shifts to pick calm windows for study, travel, or important discussions.',
      'Consistent daily reflection helps you spot personal rhythms over the lunar month.',
    ],
  },
];

export const GEMSTONE_REMEDIES: ReadonlyArray<RemedyItem> = [
  {
    planet: 'Jupiter (Guru)',
    gemstone: 'Yellow Sapphire (Pukhraj)',
    metal: 'Gold',
    day: 'Thursday morning',
    guidance: 'Traditionally associated with clarity in study, mentorship, and steady planning.',
  },
  {
    planet: 'Venus (Shukra)',
    gemstone: 'Opal or White Zircon',
    metal: 'Silver',
    day: 'Friday morning',
    guidance: 'Associated with creative harmony, diplomacy, and domestic comfort.',
  },
  {
    planet: 'Mercury (Budha)',
    gemstone: 'Emerald (Panna)',
    metal: 'Gold or Silver',
    day: 'Wednesday morning',
    guidance: 'Linked with clear communication, analytical work, and balanced decisions.',
  },
];

export const INITIAL_NOTIFICATIONS: ReadonlyArray<NotificationItem> = [
  {
    id: 'n1',
    type: 'chat',
    title: 'Acharya Devika Sharma is now online',
    body: 'Available for Vedic and Career consultations at ₹20/min.',
    timeLabel: '2m ago',
    unread: true,
  },
  {
    id: 'n2',
    type: 'horoscope',
    title: 'Daily horoscope ready',
    body: 'Your Today, Tomorrow, and Weekly guidance has been refreshed.',
    timeLabel: '1h ago',
    unread: true,
  },
  {
    id: 'n3',
    type: 'chat',
    title: 'Chat session completed',
    body: 'Your consultation summary with Gurpreet Kaur Gill is saved.',
    timeLabel: 'Yesterday',
    unread: false,
  },
  {
    id: 'n4',
    type: 'offer',
    title: 'Introductory offer expiring soon',
    body: 'Use sample code FIRST50 before midnight on your first recharge.',
    timeLabel: 'Yesterday',
    unread: false,
  },
];

export const INITIAL_TRANSACTIONS: ReadonlyArray<WalletTransaction> = [
  {
    id: 'tx_1',
    title: 'Welcome Wallet Credit',
    subtitle: 'Starter sample balance',
    amountInr: 120,
    isCredit: true,
    timestampLabel: 'Today, 09:00 AM',
  },
  {
    id: 'tx_2',
    title: 'Chat with Acharya Devika',
    subtitle: '2 min consultation',
    amountInr: 40,
    isCredit: false,
    timestampLabel: 'Yesterday, 07:45 PM',
  },
];

export const INITIAL_CONSULTATIONS: ReadonlyArray<ConsultationRecord> = [
  {
    id: 'hist_1',
    astrologerId: 'a1',
    astrologerName: 'Acharya Devika Sharma',
    channel: 'Chat',
    durationSeconds: 180,
    amountDeductedInr: 60,
    ratingGiven: 5,
    ratingComment: 'Helpful timing overview.',
    refundStatus: 'Not required',
    dateLabel: 'Yesterday, 07:45 PM',
  },
  {
    id: 'hist_2',
    astrologerId: 'a4',
    astrologerName: 'Gurpreet Kaur Gill',
    channel: 'Call',
    durationSeconds: 120,
    amountDeductedInr: 36,
    ratingGiven: 4,
    refundStatus: 'Refunded',
    dateLabel: '2 days ago',
  },
];

export const INITIAL_BIRTH_PROFILES: ReadonlyArray<BirthProfile> = [
  {
    id: 'bp_self',
    relation: 'Self',
    name: 'Aarav Mehta',
    birthDate: '1996-08-14',
    birthTime: '09:30',
    birthPlace: 'Jaipur, India',
  },
  {
    id: 'bp_spouse',
    relation: 'Spouse',
    name: 'Meera Mehta',
    birthDate: '1997-11-22',
    birthTime: '17:15',
    birthPlace: 'Pune, India',
  },
];

export const HELP_FAQS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: 'How does per-minute chat billing work?',
    answer:
      'Credits are deducted once per completed minute from your wallet balance. You receive a low-balance warning before reaching ₹0.',
  },
  {
    question: 'How do I save multiple family Kundli profiles?',
    answer:
      'Open the Kundli tab, tap Add Profile, and select Self, Spouse, Child, or Parent. Profiles stay saved locally for chart and Gun Milan checks.',
  },
  {
    question: 'Can I reschedule or review a booked session?',
    answer:
      'Scheduled sessions appear directly on the Home tab with your booking ID. Future backend integration can add calendar sync.',
  },
  {
    question: 'How do coupon codes apply during recharge?',
    answer:
      'Enter FIRST50 or WEEKEND10 in the Wallet tab before tapping a recharge pack to preview the sample discount.',
  },
  {
    question: 'How are chat summaries downloaded?',
    answer:
      'Open Chat History from your Profile tab, tap any session, and choose Download Summary to export a plain-text summary.',
  },
];

export const LEGAL_DOCUMENTS: ReadonlyArray<LegalDocument> = [
  {
    id: 'terms',
    title: 'Terms & Conditions',
    sections: [
      'Replace with final legal text before publishing to the App Store or Google Play.',
      'These placeholder terms govern account access, per-minute wallet consultations, scheduling bookings, and user conduct across Ask the Stars.',
      'All sample features in this build operate locally using placeholder data without live payment processing.',
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    sections: [
      'Replace with final legal text describing real data collection, retention, and deletion workflows.',
      'Birth dates, times, places, notification preferences, and consultation history in this sample build are stored locally on your device.',
      'Account deletion requests trigger confirmation prompts and mark local account removal status.',
    ],
  },
  {
    id: 'refund',
    title: 'Refund Policy',
    sections: [
      'Replace with final legal text detailing wallet top-up, coupon, and Monthly Plus subscription refund eligibility.',
      'Any completed mock payments or gifted consultation packs in this preview represent simulated credits only.',
    ],
  },
  {
    id: 'disclaimer',
    title: 'Disclaimer',
    sections: [
      'Astrology services are for guidance and entertainment and do not replace medical, legal, or financial advice.',
      'Replace with final legal text for regional compliance disclosures and gemstone/remedy disclaimers.',
    ],
  },
];

export const UI_TRANSLATIONS: Record<
  AppLanguage,
  {
    navHome: string;
    navAstrologers: string;
    navKundli: string;
    navWallet: string;
    navProfile: string;
    homeTitle: string;
    homeSubtitle: string;
    panchangTitle: string;
    followingTitle: string;
    upcomingTitle: string;
    articlesTitle: string;
    profileTitle: string;
    profileSubtitle: string;
    notificationsLabel: string;
    chatHistoryLabel: string;
    helpCenterLabel: string;
    accountSettingsLabel: string;
    legalPagesLabel: string;
    languageLabel: string;
    logoutLabel: string;
  }
> = {
  English: {
    navHome: 'Home',
    navAstrologers: 'Astrologers',
    navKundli: 'Kundli',
    navWallet: 'Wallet',
    navProfile: 'Profile',
    homeTitle: 'Zodiac & Daily Horoscope',
    homeSubtitle: 'Daily Panchang, followed advisors, scheduled calls, and your zodiac guidance.',
    panchangTitle: 'Daily Panchang',
    followingTitle: 'Following',
    upcomingTitle: 'Upcoming Scheduled Sessions',
    articlesTitle: 'Astrology Basics',
    profileTitle: 'Profile & Settings',
    profileSubtitle: 'Account, chat summaries, notifications, support, legal, and themes.',
    notificationsLabel: 'Notifications',
    chatHistoryLabel: 'Chat History & Summaries',
    helpCenterLabel: 'Help & Contact Support',
    accountSettingsLabel: 'Account Settings',
    legalPagesLabel: 'Legal & Disclaimers',
    languageLabel: 'Language Setting',
    logoutLabel: 'Logout',
  },
  Hindi: {
    navHome: 'होम',
    navAstrologers: 'ज्योतिषी',
    navKundli: 'कुंडली',
    navWallet: 'वॉलेट',
    navProfile: 'प्रोफ़ाइल',
    homeTitle: 'राशिफल और दैनिक मार्गदर्शन',
    homeSubtitle: 'दैनिक पंचांग, पसंदीदा ज्योतिषी, आगामी सत्र और राशि जानकारी।',
    panchangTitle: 'दैनिक पंचांग',
    followingTitle: 'फ़ॉलो किए गए ज्योतिषी',
    upcomingTitle: 'आगामी निर्धारित सत्र',
    articlesTitle: 'ज्योतिष लेख',
    profileTitle: 'प्रोफ़ाइल और सेटिंग्स',
    profileSubtitle: 'खाता, चैट इतिहास, सूचनाएं, सहायता, नियम और थीम।',
    notificationsLabel: 'सूचनाएं',
    chatHistoryLabel: 'चैट इतिहास और सारांश',
    helpCenterLabel: 'सहायता और संपर्क',
    accountSettingsLabel: 'खाता सेटिंग्स',
    legalPagesLabel: 'कानूनी और अस्वीकरण',
    languageLabel: 'भाषा चुनें',
    logoutLabel: 'लॉग आउट',
  },
  Punjabi: {
    navHome: 'ਹੋਮ',
    navAstrologers: 'ਜੋਤਸ਼ੀ',
    navKundli: 'ਕੁੰਡਲੀ',
    navWallet: 'ਵਾਲਿਟ',
    navProfile: 'ਪ੍ਰੋਫ਼ਾਈਲ',
    homeTitle: 'ਰਾਸ਼ੀਫਲ ਅਤੇ ਰੋਜ਼ਾਨਾ ਸਲਾਹ',
    homeSubtitle: 'ਰੋਜ਼ਾਨਾ ਪੰਚਾਂਗ, ਫਾਲੋ ਕੀਤੇ ਜੋਤਸ਼ੀ, ਬੁਕਿੰਗ ਅਤੇ ਰਾਸ਼ੀ ਵੇਰਵੇ।',
    panchangTitle: 'ਰੋਜ਼ਾਨਾ ਪੰਚਾਂਗ',
    followingTitle: 'ਫਾਲੋ ਕੀਤੇ ਜੋਤਸ਼ੀ',
    upcomingTitle: 'ਆਉਣ ਵਾਲੇ ਸੈਸ਼ਨ',
    articlesTitle: 'ਜੋਤਿਸ਼ ਲੇਖ',
    profileTitle: 'ਪ੍ਰੋਫ਼ਾਈਲ ਅਤੇ ਸੈਟਿੰਗਾਂ',
    profileSubtitle: 'ਖਾਤਾ, ਚੈਟ ਇਤਿਹਾਸ, ਸੂਚਨਾਵਾਂ, ਸਹਾਇਤਾ, ਕਾਨੂੰਨੀ ਅਤੇ ਥੀਮ।',
    notificationsLabel: 'ਸੂਚਨਾਵਾਂ',
    chatHistoryLabel: 'ਚੈਟ ਇਤਿਹਾਸ ਅਤੇ ਸਾਰ',
    helpCenterLabel: 'ਮਦਦ ਅਤੇ ਸਪੋਰਟ',
    accountSettingsLabel: 'ਖਾਤਾ ਸੈਟਿੰਗਾਂ',
    legalPagesLabel: 'ਕਾਨੂੰਨੀ ਅਤੇ ਡਿਸਕਲੇਮਰ',
    languageLabel: 'ਭਾਸ਼ਾ ਚੁਣੋ',
    logoutLabel: 'ਲੌਗ ਆਉਟ',
  },
};

export const SAMPLE_ASTROLOGER_REPLIES: ReadonlyArray<string> = [
  'I see a supportive Jupiter transit across your chart over the next few weeks. Focus on steady action.',
  'Your Moon placement highlights emotional clarity right now. Avoid rushing major financial choices before Friday.',
  'In your current Dasha window, open conversations with mentors or family bring helpful answers.',
  'A calm morning routine supports both your energy and focus throughout this month.',
];

export const ACCENT_PALETTE: ReadonlyArray<{ label: string; hex: string }> = [
  { label: 'Celestial Gold', hex: '#E5B95C' },
  { label: 'Royal Gold', hex: '#D4AF37' },
  { label: 'Rose Quartz', hex: '#C87D87' },
  { label: 'Aurora Emerald', hex: '#2CC5A5' },
  { label: 'Astral Violet', hex: '#8B7CF6' },
  { label: 'Sapphire Sky', hex: '#4B9CE8' },
  { label: 'Solar Amber', hex: '#E07A4F' },
  { label: 'Nebula Rose', hex: '#D46293' },
];

export const THEME_PRESETS: Record<ThemePresetId, ThemePreset> = {
  cosmicNight: {
    id: 'cosmicNight',
    name: 'Cosmic Night',
    tagline: 'Deep navy & astral violet with drifting starlight',
    defaultAccent: '#E5B95C',
    defaultDarkMode: true,
    defaultFontStyle: 'modern',
    particleStyle: 'stars',
    dark: {
      bgStart: '#070A19',
      bgMid: '#1A1138',
      bgEnd: '#0C142B',
      surface: 'rgba(20, 24, 51, 0.88)',
      surfaceMuted: 'rgba(28, 34, 70, 0.72)',
      textPrimary: '#F4F5FB',
      textMuted: '#B4B9D4',
      border: 'rgba(229, 185, 92, 0.24)',
    },
    light: {
      bgStart: '#F3F4FA',
      bgMid: '#E9E5F7',
      bgEnd: '#F7F7FC',
      surface: 'rgba(255, 255, 255, 0.94)',
      surfaceMuted: 'rgba(239, 240, 250, 0.9)',
      textPrimary: '#15182B',
      textMuted: '#535875',
      border: 'rgba(21, 24, 43, 0.12)',
    },
  },
  royalGold: {
    id: 'royalGold',
    name: 'Royal Gold',
    tagline: 'Obsidian black & burnished gold with golden dust',
    defaultAccent: '#D4AF37',
    defaultDarkMode: true,
    defaultFontStyle: 'classic',
    particleStyle: 'goldenDust',
    dark: {
      bgStart: '#060608',
      bgMid: '#17130A',
      bgEnd: '#0A0907',
      surface: 'rgba(22, 19, 13, 0.90)',
      surfaceMuted: 'rgba(34, 29, 19, 0.78)',
      textPrimary: '#FAF5E8',
      textMuted: '#C5B99A',
      border: 'rgba(212, 175, 55, 0.28)',
    },
    light: {
      bgStart: '#FAF7EF',
      bgMid: '#F3EBD8',
      bgEnd: '#FCF9F2',
      surface: 'rgba(255, 253, 248, 0.95)',
      surfaceMuted: 'rgba(244, 237, 222, 0.9)',
      textPrimary: '#1E1910',
      textMuted: '#635842',
      border: 'rgba(130, 102, 24, 0.18)',
    },
  },
  mysticRose: {
    id: 'mysticRose',
    name: 'Mystic Rose',
    tagline: 'Warm cream, rose gold & soft blush petals',
    defaultAccent: '#B5636E',
    defaultDarkMode: false,
    defaultFontStyle: 'elegant',
    particleStyle: 'petals',
    dark: {
      bgStart: '#1D1016',
      bgMid: '#2D1720',
      bgEnd: '#160C11',
      surface: 'rgba(38, 22, 29, 0.90)',
      surfaceMuted: 'rgba(54, 31, 41, 0.76)',
      textPrimary: '#FDF2F4',
      textMuted: '#D6B3BC',
      border: 'rgba(214, 148, 159, 0.28)',
    },
    light: {
      bgStart: '#FDF6F4',
      bgMid: '#FBE9EB',
      bgEnd: '#F9EFEA',
      surface: 'rgba(255, 251, 250, 0.95)',
      surfaceMuted: 'rgba(249, 236, 236, 0.9)',
      textPrimary: '#2D1A20',
      textMuted: '#6F4E57',
      border: 'rgba(181, 99, 110, 0.20)',
    },
  },
  oceanAurora: {
    id: 'oceanAurora',
    name: 'Ocean Aurora',
    tagline: 'Deep sea teal & emerald aurora light-waves',
    defaultAccent: '#2CC5A5',
    defaultDarkMode: true,
    defaultFontStyle: 'modern',
    particleStyle: 'aurora',
    dark: {
      bgStart: '#03171D',
      bgMid: '#083536',
      bgEnd: '#052029',
      surface: 'rgba(10, 38, 43, 0.90)',
      surfaceMuted: 'rgba(15, 53, 59, 0.78)',
      textPrimary: '#ECFBF8',
      textMuted: '#9EC9C2',
      border: 'rgba(44, 197, 165, 0.26)',
    },
    light: {
      bgStart: '#F0FAF8',
      bgMid: '#DFF4EE',
      bgEnd: '#F4FBFB',
      surface: 'rgba(255, 255, 255, 0.95)',
      surfaceMuted: 'rgba(229, 246, 241, 0.9)',
      textPrimary: '#0E292D',
      textMuted: '#3F666C',
      border: 'rgba(14, 92, 82, 0.16)',
    },
  },
};

export const ZODIAC_SIGNS: ReadonlyArray<ZodiacSign> = [
  {
    id: 'aries',
    name: 'Aries',
    symbol: '♈',
    dateRange: 'Mar 21 – Apr 19',
    element: 'Fire',
    rulingPlanet: 'Mars',
    shortTrait: 'Bold, pioneering & radiant',
    horoscope:
      'Mars aligns cleanly with your creative sector today. Trust a decisive first step on a stalled project, and leave room for candid evening conversations.',
    tomorrowHoroscope:
      'Tomorrow brings calm momentum around finances. Review one recurring expense and reserve your afternoon for focused planning.',
    weeklyHoroscope:
      'This week highlights leadership and fresh starts. Midweek favors career outreach, while the weekend restores balance through outdoor time.',
    luckyNumber: 9,
    luckyColor: 'Crimson Amber',
    compatibility: 'Leo & Sagittarius',
  },
  {
    id: 'taurus',
    name: 'Taurus',
    symbol: '♉',
    dateRange: 'Apr 20 – May 20',
    element: 'Earth',
    rulingPlanet: 'Venus',
    shortTrait: 'Grounded, patient & artistic',
    horoscope:
      'Venus brings calm clarity to financial and domestic choices. Slow down around midday to notice an overlooked practical detail that pays off later this week.',
    tomorrowHoroscope:
      'A warm message from a friend brightens tomorrow morning. Lean into creative craft or cooking to unwind.',
    weeklyHoroscope:
      'Steady progress defines your week. Long-term savings and home comfort benefit from thoughtful, unhurried decisions.',
    luckyNumber: 6,
    luckyColor: 'Emerald Moss',
    compatibility: 'Virgo & Capricorn',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    symbol: '♊',
    dateRange: 'May 21 – Jun 20',
    element: 'Air',
    rulingPlanet: 'Mercury',
    shortTrait: 'Curious, witty & adaptable',
    horoscope:
      'Mercury sparks lively exchanges and unexpected invitations. Write down your brightest afternoon thoughts before jumping between commitments.',
    tomorrowHoroscope:
      'Tomorrow favors short trips, study, and wrapping up unanswered messages with clarity.',
    weeklyHoroscope:
      'Curiosity opens doors across work and social circles this week. Prioritize depth over juggling too many commitments.',
    luckyNumber: 5,
    luckyColor: 'Citrine Yellow',
    compatibility: 'Libra & Aquarius',
  },
  {
    id: 'cancer',
    name: 'Cancer',
    symbol: '♋',
    dateRange: 'Jun 21 – Jul 22',
    element: 'Water',
    rulingPlanet: 'Moon',
    shortTrait: 'Intuitive, nurturing & loyal',
    horoscope:
      'Lunar tides heighten your empathy and inner compass. Protect your quiet morning rhythm and share appreciation with someone close to home.',
    tomorrowHoroscope:
      'Tomorrow invites practical reflection on personal goals. Trust your first instinct when choosing between two offers.',
    weeklyHoroscope:
      'Home, emotional renewal, and trusted alliances take center stage. Midweek brings reassuring news regarding a family matter.',
    luckyNumber: 2,
    luckyColor: 'Pearl Silver',
    compatibility: 'Scorpio & Pisces',
  },
  {
    id: 'leo',
    name: 'Leo',
    symbol: '♌',
    dateRange: 'Jul 23 – Aug 22',
    element: 'Fire',
    rulingPlanet: 'Sun',
    shortTrait: 'Warm, charismatic & expressive',
    horoscope:
      'Solar warmth amplifies your leadership and generosity. A collaborative effort blossoms when you invite others onto the stage beside you.',
    tomorrowHoroscope:
      'Tomorrow rewards quiet preparation behind the scenes before a busy presentation later in the week.',
    weeklyHoroscope:
      'Creative visibility rises steadily. Balance public ambition with restful evenings so your vitality stays high.',
    luckyNumber: 1,
    luckyColor: 'Burnished Gold',
    compatibility: 'Aries & Sagittarius',
  },
  {
    id: 'virgo',
    name: 'Virgo',
    symbol: '♍',
    dateRange: 'Aug 23 – Sep 22',
    element: 'Earth',
    rulingPlanet: 'Mercury',
    shortTrait: 'Discerning, thoughtful & precise',
    horoscope:
      'Today favors gentle refinement over perfectionism. Tidying one lingering routine frees up surprising mental space by dusk.',
    tomorrowHoroscope:
      'Tomorrow brings constructive feedback from a colleague that sharpens your next milestone.',
    weeklyHoroscope:
      'Wellness habits and organized workflows yield measurable rewards this week. Celebrate small consistent wins.',
    luckyNumber: 8,
    luckyColor: 'Sage Olive',
    compatibility: 'Taurus & Capricorn',
  },
  {
    id: 'libra',
    name: 'Libra',
    symbol: '♎',
    dateRange: 'Sep 23 – Oct 22',
    element: 'Air',
    rulingPlanet: 'Venus',
    shortTrait: 'Diplomatic, graceful & fair',
    horoscope:
      'Harmony flows through partnerships when you state your preferences openly. Seek beauty in music, art, or an unhurried walk.',
    tomorrowHoroscope:
      'Tomorrow encourages clear agreements in shared projects or finances.',
    weeklyHoroscope:
      'Relationships deepen through honest dialogue. A social gathering near Friday sparks inspiring new ideas.',
    luckyNumber: 7,
    luckyColor: 'Rose Quartz',
    compatibility: 'Gemini & Aquarius',
  },
  {
    id: 'scorpio',
    name: 'Scorpio',
    symbol: '♏',
    dateRange: 'Oct 23 – Nov 21',
    element: 'Water',
    rulingPlanet: 'Pluto',
    shortTrait: 'Magnetic, perceptive & deep',
    horoscope:
      'Your intuition reads beneath surface words with ease. Channel deep focus into research or personal renewal rather than second-guessing.',
    tomorrowHoroscope:
      'Tomorrow reveals a subtle clue that simplifies a complex decision at work.',
    weeklyHoroscope:
      'Transformation feels grounded this week. Let go of outdated routines to make room for meaningful growth.',
    luckyNumber: 4,
    luckyColor: 'Obsidian Plum',
    compatibility: 'Cancer & Pisces',
  },
  {
    id: 'sagittarius',
    name: 'Sagittarius',
    symbol: '♐',
    dateRange: 'Nov 22 – Dec 21',
    element: 'Fire',
    rulingPlanet: 'Jupiter',
    shortTrait: 'Optimistic, adventurous & wise',
    horoscope:
      'Jupiter widens your horizon through learning or travel planning. An honest conversation opens a promising new perspective.',
    tomorrowHoroscope:
      'Tomorrow brings upbeat energy for teaching, writing, or exploring a fresh skill.',
    weeklyHoroscope:
      'Optimism attracts helpful mentors this week. Keep schedules realistic so spontaneity still has room.',
    luckyNumber: 3,
    luckyColor: 'Royal Indigo',
    compatibility: 'Aries & Leo',
  },
  {
    id: 'capricorn',
    name: 'Capricorn',
    symbol: '♑',
    dateRange: 'Dec 22 – Jan 19',
    element: 'Earth',
    rulingPlanet: 'Saturn',
    shortTrait: 'Steadfast, strategic & wise',
    horoscope:
      'Saturn rewards steady craftsmanship and long-range patience. Acknowledge how far your discipline has carried you before setting the next milestone.',
    tomorrowHoroscope:
      'Tomorrow supports structured financial planning and clearing overdue administrative tasks.',
    weeklyHoroscope:
      'Career authority strengthens through calm reliability. Make time for family warmth over the weekend.',
    luckyNumber: 10,
    luckyColor: 'Slate Charcoal',
    compatibility: 'Taurus & Virgo',
  },
  {
    id: 'aquarius',
    name: 'Aquarius',
    symbol: '♒',
    dateRange: 'Jan 20 – Feb 18',
    element: 'Air',
    rulingPlanet: 'Uranus',
    shortTrait: 'Inventive, humanitarian & free',
    horoscope:
      'Original ideas arrive through community and shared curiosity. Dare to propose an unconventional approach that simplifies things for everyone.',
    tomorrowHoroscope:
      'Tomorrow connects you with peers who share your long-term vision.',
    weeklyHoroscope:
      'Innovation and teamwork align smoothly this week. Guard your sleep schedule amid exciting brainstorming.',
    luckyNumber: 11,
    luckyColor: 'Electric Teal',
    compatibility: 'Gemini & Libra',
  },
  {
    id: 'pisces',
    name: 'Pisces',
    symbol: '♓',
    dateRange: 'Feb 19 – Mar 20',
    element: 'Water',
    rulingPlanet: 'Neptune',
    shortTrait: 'Dreamy, compassionate & poetic',
    horoscope:
      'Neptune softens sharp edges and enriches creative imagination. Pay attention to recurring symbols in dreams or art today.',
    tomorrowHoroscope:
      'Tomorrow brings gentle emotional closure and renewed creative clarity.',
    weeklyHoroscope:
      'Compassion and intuition guide you effortlessly this week. Pair creative inspiration with one grounded daily habit.',
    luckyNumber: 12,
    luckyColor: 'Seafoam Mist',
    compatibility: 'Cancer & Scorpio',
  },
];

export const SAMPLE_ASTROLOGERS: ReadonlyArray<AstrologerProfile> = [
  {
    id: 'a1',
    name: 'Acharya Devika Sharma',
    specialties: ['Vedic', 'Love', 'Career'],
    languages: ['Hindi', 'English'],
    yearsExperience: 14,
    isVerified: true,
    totalSessions: 4820,
    rating: 4.9,
    reviews: 1240,
    pricePerMinute: 20,
    isOnline: true,
    about:
      'Acharya Devika Sharma has guided over 12,000 seekers using Parashari Kundli analysis, Vimshottari Dasha timing, and relationship synastry.',
    reviewList: [
      {
        reviewerName: 'Rohan K.',
        rating: 5,
        comment: 'Clear timeline on my job switch and very patient with follow-up questions.',
        dateLabel: '2 days ago',
      },
      {
        reviewerName: 'Sneha P.',
        rating: 5,
        comment: 'Accurate Kundli breakdown and practical remedies without any fear-mongering.',
        dateLabel: '1 week ago',
      },
    ],
  },
  {
    id: 'a2',
    name: 'Pt. Harpreet Singh Bedi',
    specialties: ['Vedic', 'Finance', 'Career'],
    languages: ['Punjabi', 'Hindi', 'English'],
    yearsExperience: 18,
    isVerified: true,
    totalSessions: 3690,
    rating: 4.9,
    reviews: 980,
    pricePerMinute: 25,
    isOnline: true,
    about:
      'Specialist in wealth houses, business Muhurta, and Saturn transit strategies with 18 years of consultation experience.',
    reviewList: [
      {
        reviewerName: 'Manpreet S.',
        rating: 5,
        comment: 'Helped me time my business expansion with calm, grounded advice.',
        dateLabel: '3 days ago',
      },
      {
        reviewerName: 'Ananya V.',
        rating: 4,
        comment: 'Detailed explanation of my 10th house and upcoming Dasha shift.',
        dateLabel: '2 weeks ago',
      },
    ],
  },
  {
    id: 'a3',
    name: 'Meera Krishnan',
    specialties: ['Health', 'Vedic', 'Career'],
    languages: ['English', 'Hindi'],
    yearsExperience: 12,
    isVerified: true,
    totalSessions: 2410,
    rating: 4.8,
    reviews: 745,
    pricePerMinute: 18,
    isOnline: false,
    about:
      'Combines Nakshatra wellness astrology with career counseling to help clients align daily routines and work goals.',
    reviewList: [
      {
        reviewerName: 'Vikram D.',
        rating: 5,
        comment: 'Thoughtful and reassuring session on work-life balance.',
        dateLabel: '5 days ago',
      },
    ],
  },
  {
    id: 'a4',
    name: 'Gurpreet Kaur Gill',
    specialties: ['Tarot', 'Love', 'Health'],
    languages: ['Punjabi', 'English'],
    yearsExperience: 9,
    isVerified: true,
    totalSessions: 1980,
    rating: 4.7,
    reviews: 615,
    pricePerMinute: 18,
    isOnline: true,
    about:
      'Intuitive Tarot reader and lunar cycle counselor focused on emotional clarity, relationships, and mindful personal growth.',
    reviewList: [
      {
        reviewerName: 'Simran T.',
        rating: 5,
        comment: 'Her Tarot spread gave me instant clarity during a tough week.',
        dateLabel: 'Yesterday',
      },
      {
        reviewerName: 'Kabir M.',
        rating: 4,
        comment: 'Warm, empathetic, and straight to the point.',
        dateLabel: '6 days ago',
      },
    ],
  },
  {
    id: 'a5',
    name: 'Julian Vance',
    specialties: ['Tarot', 'Finance', 'Love'],
    languages: ['English'],
    yearsExperience: 11,
    isVerified: false,
    totalSessions: 2150,
    rating: 4.8,
    reviews: 830,
    pricePerMinute: 30,
    isOnline: false,
    about:
      'Western natal astrologer and Tarot advisor guiding Saturn returns, financial cycles, and relationship dynamics.',
    reviewList: [
      {
        reviewerName: 'Nadia L.',
        rating: 5,
        comment: 'Deeply insightful reading on my Venus transit and long-term partnership.',
        dateLabel: '4 days ago',
      },
    ],
  },
  {
    id: 'a6',
    name: 'Acharya Raghav Joshi',
    specialties: ['Finance', 'Vedic', 'Health'],
    languages: ['Hindi', 'English'],
    yearsExperience: 16,
    isVerified: true,
    totalSessions: 1640,
    rating: 4.6,
    reviews: 520,
    pricePerMinute: 15,
    isOnline: true,
    about:
      'Focused on Prashna horary charts, planetary Dosha remedies, and financial decision windows.',
    reviewList: [
      {
        reviewerName: 'Deepak R.',
        rating: 5,
        comment: 'Very affordable and insightful Prashna reading.',
        dateLabel: '1 week ago',
      },
    ],
  },
];
