import {
  AppLanguage,
  AstrologerCategory,
  AstrologerLanguage,
  AstrologerProfile,
  AstrologerReview,
  AstrologerSortBy,
  BirthProfile,
  ConsultationRecord,
  DAILY_PANCHANG,
  FontStyleId,
  GuidanceInterest,
  INITIAL_BIRTH_PROFILES,
  INITIAL_CONSULTATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TRANSACTIONS,
  NotificationItem,
  OfflineContentCache,
  RechargePack,
  SAMPLE_COUPONS,
  ScheduledBooking,
  THEME_PRESETS,
  ThemePresetId,
  WalletTransaction,
  ZODIAC_SIGNS,
  ZodiacSign,
} from '../data/astrologyData';

export interface AppSettings {
  themePreset: ThemePresetId;
  isDarkMode: boolean;
  accentColor: string;
  fontStyle: FontStyleId;
}

export interface KundliFormInput {
  name: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
}

export interface KundliValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof KundliFormInput, string>>;
}

export interface PlanetaryPlacement {
  planet: string;
  house: number;
  sign: string;
  degree: string;
}

export interface KundliChartOutput {
  name: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  lagna: ZodiacSign;
  moonSign: ZodiacSign;
  nakshatra: string;
  houseLabels: string[];
  placements: PlanetaryPlacement[];
  dashaSummary: ReadonlyArray<string>;
  doshaSummary: ReadonlyArray<string>;
}

export interface NotificationPrefs {
  chatAlerts: boolean;
  horoscopeReminderTime: string;
  offersEnabled: boolean;
}

export interface AppSessionData {
  walletBalanceInr: number;
  transactions: WalletTransaction[];
  consultations: ConsultationRecord[];
  savedKundli: KundliFormInput | null;
  birthProfiles: BirthProfile[];
  activeBirthProfileId: string;
  offerDismissed: boolean;
  userName: string;
  userEmail: string;
  userPhone: string;
  avatarId: string;
  appLanguage: AppLanguage;
  guidanceInterests: GuidanceInterest[];
  onboardingCompleted: boolean;
  favouriteIds: string[];
  followedIds: string[];
  scheduledBookings: ScheduledBooking[];
  notifications: NotificationItem[];
  notificationPrefs: NotificationPrefs;
  monthlyPlusSubscribed: boolean;
  hasUsedFirstRechargeCoupon: boolean;
  referralMinutesEarned: number;
  blockedAstrologerIds: string[];
  reportedAstrologerIds: string[];
  reportedMessageIds: string[];
  customAstrologerReviews: Record<string, AstrologerReview[]>;
  isUnder18: boolean;
  birthConsentAccepted: boolean;
  accountDeletionRequested: boolean;
}

export const SETTINGS_STORAGE_KEY = 'ask_the_stars_settings_v1';
export const SESSION_STORAGE_KEY = 'ask_the_stars_session_v2';
export const OFFLINE_CACHE_STORAGE_KEY = 'ask_the_stars_offline_cache_v1';

export function getDefaultSettings(): AppSettings {
  const preset = THEME_PRESETS.cosmicNight;
  return {
    themePreset: preset.id,
    isDarkMode: preset.defaultDarkMode,
    accentColor: preset.defaultAccent,
    fontStyle: preset.defaultFontStyle,
  };
}

export function getDefaultSession(): AppSessionData {
  const initialProfiles = [...INITIAL_BIRTH_PROFILES];
  return {
    walletBalanceInr: 80,
    transactions: [...INITIAL_TRANSACTIONS],
    consultations: [...INITIAL_CONSULTATIONS],
    savedKundli: {
      name: initialProfiles[0].name,
      birthDate: initialProfiles[0].birthDate,
      birthTime: initialProfiles[0].birthTime,
      birthPlace: initialProfiles[0].birthPlace,
    },
    birthProfiles: initialProfiles,
    activeBirthProfileId: initialProfiles[0].id,
    offerDismissed: false,
    userName: 'Aarav Mehta',
    userEmail: 'aarav.mehta@example.com',
    userPhone: '+91 98765 43210',
    avatarId: 'leo',
    appLanguage: 'English',
    guidanceInterests: ['Career', 'Love'],
    onboardingCompleted: false,
    favouriteIds: ['a1'],
    followedIds: ['a1', 'a4'],
    scheduledBookings: [
      {
        id: 'sched_seed',
        bookingCode: 'AST-4082',
        astrologerId: 'a2',
        astrologerName: 'Pt. Harpreet Singh Bedi',
        date: 'Tomorrow',
        time: '11:30 AM',
        topic: 'Career & Business Muhurta',
      },
    ],
    notifications: [...INITIAL_NOTIFICATIONS],
    notificationPrefs: {
      chatAlerts: true,
      horoscopeReminderTime: '08:00',
      offersEnabled: true,
    },
    monthlyPlusSubscribed: false,
    hasUsedFirstRechargeCoupon: false,
    referralMinutesEarned: 6,
    blockedAstrologerIds: [],
    reportedAstrologerIds: [],
    reportedMessageIds: [],
    customAstrologerReviews: {},
    isUnder18: false,
    birthConsentAccepted: false,
    accountDeletionRequested: false,
  };
}

export function parseStoredSettings(raw: string | null): AppSettings {
  const fallback = getDefaultSettings();
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const themePreset: ThemePresetId =
      parsed.themePreset && parsed.themePreset in THEME_PRESETS
        ? parsed.themePreset
        : fallback.themePreset;

    const fontStyle: FontStyleId =
      parsed.fontStyle === 'modern' ||
      parsed.fontStyle === 'classic' ||
      parsed.fontStyle === 'elegant'
        ? parsed.fontStyle
        : THEME_PRESETS[themePreset].defaultFontStyle;

    const accentColor =
      typeof parsed.accentColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(parsed.accentColor)
        ? parsed.accentColor
        : THEME_PRESETS[themePreset].defaultAccent;

    const isDarkMode =
      typeof parsed.isDarkMode === 'boolean'
        ? parsed.isDarkMode
        : THEME_PRESETS[themePreset].defaultDarkMode;

    return { themePreset, isDarkMode, accentColor, fontStyle };
  } catch {
    return fallback;
  }
}

export function parseStoredSession(raw: string | null): AppSessionData {
  const fallback = getDefaultSession();
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<AppSessionData>;
    return {
      ...fallback,
      walletBalanceInr:
        typeof parsed.walletBalanceInr === 'number' && parsed.walletBalanceInr >= 0
          ? Math.floor(parsed.walletBalanceInr)
          : fallback.walletBalanceInr,
      transactions: Array.isArray(parsed.transactions)
        ? parsed.transactions
        : fallback.transactions,
      consultations: Array.isArray(parsed.consultations)
        ? parsed.consultations
        : fallback.consultations,
      savedKundli:
        parsed.savedKundli &&
        typeof parsed.savedKundli.name === 'string' &&
        typeof parsed.savedKundli.birthPlace === 'string'
          ? parsed.savedKundli
          : fallback.savedKundli,
      birthProfiles:
        Array.isArray(parsed.birthProfiles) && parsed.birthProfiles.length > 0
          ? parsed.birthProfiles
          : fallback.birthProfiles,
      activeBirthProfileId:
        typeof parsed.activeBirthProfileId === 'string' && parsed.activeBirthProfileId
          ? parsed.activeBirthProfileId
          : fallback.activeBirthProfileId,
      offerDismissed: Boolean(parsed.offerDismissed),
      userName:
        typeof parsed.userName === 'string' && parsed.userName.trim()
          ? parsed.userName
          : fallback.userName,
      userEmail:
        typeof parsed.userEmail === 'string' && parsed.userEmail.trim()
          ? parsed.userEmail
          : fallback.userEmail,
      userPhone:
        typeof parsed.userPhone === 'string' && parsed.userPhone.trim()
          ? parsed.userPhone
          : fallback.userPhone,
      avatarId:
        typeof parsed.avatarId === 'string' && parsed.avatarId
          ? parsed.avatarId
          : fallback.avatarId,
      appLanguage:
        parsed.appLanguage === 'Hindi' ||
        parsed.appLanguage === 'Punjabi' ||
        parsed.appLanguage === 'English'
          ? parsed.appLanguage
          : fallback.appLanguage,
      guidanceInterests: Array.isArray(parsed.guidanceInterests)
        ? parsed.guidanceInterests
        : fallback.guidanceInterests,
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
      favouriteIds: Array.isArray(parsed.favouriteIds)
        ? parsed.favouriteIds
        : fallback.favouriteIds,
      followedIds: Array.isArray(parsed.followedIds)
        ? parsed.followedIds
        : fallback.followedIds,
      scheduledBookings: Array.isArray(parsed.scheduledBookings)
        ? parsed.scheduledBookings
        : fallback.scheduledBookings,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : fallback.notifications,
      notificationPrefs: parsed.notificationPrefs
        ? { ...fallback.notificationPrefs, ...parsed.notificationPrefs }
        : fallback.notificationPrefs,
      monthlyPlusSubscribed: Boolean(parsed.monthlyPlusSubscribed),
      hasUsedFirstRechargeCoupon: Boolean(parsed.hasUsedFirstRechargeCoupon),
      referralMinutesEarned:
        typeof parsed.referralMinutesEarned === 'number'
          ? parsed.referralMinutesEarned
          : fallback.referralMinutesEarned,
      blockedAstrologerIds: Array.isArray(parsed.blockedAstrologerIds)
        ? parsed.blockedAstrologerIds
        : fallback.blockedAstrologerIds,
      reportedAstrologerIds: Array.isArray(parsed.reportedAstrologerIds)
        ? parsed.reportedAstrologerIds
        : fallback.reportedAstrologerIds,
      reportedMessageIds: Array.isArray(parsed.reportedMessageIds)
        ? parsed.reportedMessageIds
        : fallback.reportedMessageIds,
      customAstrologerReviews:
        parsed.customAstrologerReviews && typeof parsed.customAstrologerReviews === 'object'
          ? parsed.customAstrologerReviews
          : fallback.customAstrologerReviews,
      isUnder18: Boolean(parsed.isUnder18),
      birthConsentAccepted: Boolean(parsed.birthConsentAccepted),
      accountDeletionRequested: Boolean(parsed.accountDeletionRequested),
    };
  } catch {
    return fallback;
  }
}

export function applyThemePreset(presetId: ThemePresetId): AppSettings {
  const preset = THEME_PRESETS[presetId];
  return {
    themePreset: preset.id,
    isDarkMode: preset.defaultDarkMode,
    accentColor: preset.defaultAccent,
    fontStyle: preset.defaultFontStyle,
  };
}

export interface AstrologerFilterOptions {
  query?: string;
  category?: AstrologerCategory;
  language?: AstrologerLanguage;
  sortBy?: AstrologerSortBy;
  onlyOnline?: boolean;
  onlyFavourites?: boolean;
  favouriteIds?: ReadonlyArray<string>;
  blockedIds?: ReadonlyArray<string>;
}

export function sortAstrologersByInterests(
  astrologers: ReadonlyArray<AstrologerProfile>,
  interests: ReadonlyArray<GuidanceInterest>,
): AstrologerProfile[] {
  if (interests.length === 0) return [...astrologers];
  return [...astrologers].sort((a, b) => {
    const scoreA = a.specialties.filter((s) =>
      interests.includes(s as GuidanceInterest),
    ).length;
    const scoreB = b.specialties.filter((s) =>
      interests.includes(s as GuidanceInterest),
    ).length;
    if (scoreA !== scoreB) return scoreB - scoreA;
    if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
    return b.rating - a.rating;
  });
}

export function filterAndSortAstrologers(
  astrologers: ReadonlyArray<AstrologerProfile>,
  options: AstrologerFilterOptions = {},
): AstrologerProfile[] {
  const {
    query = '',
    category = 'All',
    language = 'All',
    sortBy = 'onlineFirst',
    onlyOnline = false,
    onlyFavourites = false,
    favouriteIds = [],
    blockedIds = [],
  } = options;

  const normalized = query.trim().toLowerCase();

  const filtered = astrologers.filter((astro) => {
    if (blockedIds.includes(astro.id)) return false;
    if (onlyFavourites && !favouriteIds.includes(astro.id)) return false;
    if (onlyOnline && !astro.isOnline) return false;
    if (category !== 'All' && !astro.specialties.includes(category)) return false;
    if (language !== 'All' && !astro.languages.includes(language)) return false;
    if (!normalized) return true;

    return (
      astro.name.toLowerCase().includes(normalized) ||
      astro.specialties.some((s) => s.toLowerCase().includes(normalized)) ||
      astro.languages.some((l) => l.toLowerCase().includes(normalized))
    );
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'topRated') {
      return b.rating - a.rating || b.reviews - a.reviews;
    }
    if (sortBy === 'priceLowToHigh') {
      return a.pricePerMinute - b.pricePerMinute || b.rating - a.rating;
    }
    if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
    return b.rating - a.rating;
  });
}

export function calculateRechargeTotal(pack: RechargePack): number {
  return pack.amountInr + pack.bonusInr;
}

export function validateCouponCode(
  rawCode: string,
  hasUsedFirstRechargeCoupon: boolean,
): {
  valid: boolean;
  code: string;
  discountPercent: number;
  message: string;
} {
  const clean = rawCode.trim().toUpperCase();
  if (!clean) {
    return {
      valid: false,
      code: '',
      discountPercent: 0,
      message: 'Please enter a coupon code such as FIRST50 or WEEKEND10.',
    };
  }
  const match = SAMPLE_COUPONS.find((c) => c.code === clean);
  if (!match) {
    return {
      valid: false,
      code: clean,
      discountPercent: 0,
      message: `Invalid coupon "${clean}". Try FIRST50 or WEEKEND10.`,
    };
  }
  if (match.firstRechargeOnly && hasUsedFirstRechargeCoupon) {
    return {
      valid: false,
      code: clean,
      discountPercent: 0,
      message: 'FIRST50 applies only once on your first wallet recharge.',
    };
  }
  return {
    valid: true,
    code: match.code,
    discountPercent: match.discountPercent,
    message: `${match.code} applied — ${match.description}.`,
  };
}

export function calculateDiscountedPackPrice(
  amountInr: number,
  discountPercent: number,
): number {
  if (discountPercent <= 0) return amountInr;
  return Math.max(1, Math.round(amountInr * (1 - discountPercent / 100)));
}

export function deductChatMinute(
  currentBalanceInr: number,
  pricePerMinuteInr: number,
): { nextBalanceInr: number; deductedInr: number; depleted: boolean } {
  if (currentBalanceInr <= 0) {
    return { nextBalanceInr: 0, deductedInr: 0, depleted: true };
  }
  const deductedInr = Math.min(currentBalanceInr, pricePerMinuteInr);
  const nextBalanceInr = Math.max(0, currentBalanceInr - deductedInr);
  return {
    nextBalanceInr,
    deductedInr,
    depleted: nextBalanceInr === 0,
  };
}

export function isLowWalletBalance(
  currentBalanceInr: number,
  pricePerMinuteInr: number,
): boolean {
  return currentBalanceInr <= pricePerMinuteInr * 2;
}

export function validateKundliInput(input: KundliFormInput): KundliValidationResult {
  const errors: Partial<Record<keyof KundliFormInput, string>> = {};
  if (!input.name.trim()) {
    errors.name = 'Please enter a full name.';
  }
  if (!input.birthDate.trim()) {
    errors.birthDate = 'Please select a date of birth.';
  }
  if (!input.birthTime.trim()) {
    errors.birthTime = 'Please select a birth time.';
  }
  if (!input.birthPlace.trim()) {
    errors.birthPlace = 'Please enter a birth place.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function calculateGunMilanScore(
  profileA: BirthProfile,
  profileB: BirthProfile,
): { scoreOutOf36: number; summary: string } {
  const seedA = (profileA.name + profileA.birthDate + profileA.birthPlace)
    .split('')
    .reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const seedB = (profileB.name + profileB.birthDate + profileB.birthPlace)
    .split('')
    .reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const scoreOutOf36 = 18 + ((seedA + seedB) % 16); // deterministic 18..33 out of 36
  const verdict =
    scoreOutOf36 >= 28
      ? 'Strong harmony across temperament, shared values, and lunar compatibility.'
      : scoreOutOf36 >= 23
        ? 'Balanced match with good mutual understanding and complementary strengths.'
        : 'Moderate compatibility; open dialogue and patience strengthen partnership.';
  return {
    scoreOutOf36,
    summary: `${profileA.name} & ${profileB.name}: ${verdict} (Sample Ashtakoot estimate.)`,
  };
}

export function buildSessionSummaryText(record: ConsultationRecord): string {
  const mins = Math.max(1, Math.ceil(record.durationSeconds / 60));
  const lines = [
    'Ask the Stars — Consultation Summary',
    '-----------------------------------',
    `Astrologer: ${record.astrologerName}`,
    `Type: ${record.channel}`,
    `Date: ${record.dateLabel}`,
    `Duration: ${mins} min (${record.durationSeconds}s)`,
    `Amount Deducted: ₹${record.amountDeductedInr}`,
    `Rating Given: ${record.ratingGiven ? `${record.ratingGiven}/5` : 'Not rated'}`,
  ];
  if (record.ratingComment) {
    lines.push(`Feedback: ${record.ratingComment}`);
  }
  lines.push(`Refund status: ${record.refundStatus ?? 'Not required'}`);
  if (record.problemReason) {
    lines.push(`Reported Issue: ${record.problemReason}`);
  }
  lines.push('', 'Note: Sample consultation summary generated locally.');
  return lines.join('\n');
}

export interface ConsultationStartCheck {
  allowed: boolean;
  blockedByAge: boolean;
  hasEnoughBalance: boolean;
  minBalanceNeededInr: number;
  reasonMessage?: string;
}

export function getConsultationStartCheck(params: {
  isUnder18: boolean;
  walletBalanceInr: number;
  pricePerMinute: number;
}): ConsultationStartCheck {
  const minBalanceNeededInr = Math.max(1, params.pricePerMinute);
  if (params.isUnder18) {
    return {
      allowed: false,
      blockedByAge: true,
      hasEnoughBalance: false,
      minBalanceNeededInr,
      reasonMessage: 'You must be 18 or older to book paid sessions.',
    };
  }
  const hasEnoughBalance = params.walletBalanceInr >= minBalanceNeededInr;
  return {
    allowed: hasEnoughBalance,
    blockedByAge: false,
    hasEnoughBalance,
    minBalanceNeededInr,
    reasonMessage: hasEnoughBalance
      ? undefined
      : `Minimum ₹${minBalanceNeededInr} balance required to start.`,
  };
}

export function appendAstrologerReview(
  existingMap: Record<string, AstrologerReview[]>,
  astrologerId: string,
  reviewerName: string,
  rating: number,
  comment: string,
): Record<string, AstrologerReview[]> {
  const cleanComment = comment.trim() || `Rated consultation ${rating}/5 stars.`;
  const entry: AstrologerReview = {
    reviewerName: reviewerName.trim() || 'Aarav Mehta',
    rating,
    comment: cleanComment,
    dateLabel: 'Just now',
  };
  const current = existingMap[astrologerId] ?? [];
  return {
    ...existingMap,
    [astrologerId]: [entry, ...current],
  };
}

export function applySessionProblemReport(
  consultations: ReadonlyArray<ConsultationRecord>,
  consultationId: string,
  reason: string,
  details: string,
): ConsultationRecord[] {
  return consultations.map((record) =>
    record.id === consultationId
      ? {
          ...record,
          refundStatus: 'Under review',
          problemReason: reason,
          problemDetails: details.trim(),
        }
      : record,
  );
}

export function evaluateChatNonResponse(waitingSeconds: number): {
  timedOut: boolean;
  chargedInr: number;
  message?: string;
} {
  if (waitingSeconds >= 60) {
    return {
      timedOut: true,
      chargedInr: 0,
      message: 'The astrologer is not responding. Your balance has not been charged for this time.',
    };
  }
  return { timedOut: false, chargedInr: 0 };
}

export function canAcceptBirthConsent(
  termsAccepted: boolean,
  privacyAccepted: boolean,
): boolean {
  return termsAccepted && privacyAccepted;
}

export function createOfflineContentCache(lastUpdatedLabel = 'Today, 09:00 AM'): OfflineContentCache {
  const cachedTodayHoroscopes: Record<string, string> = {};
  for (const sign of ZODIAC_SIGNS) {
    cachedTodayHoroscopes[sign.id] = sign.horoscope;
  }
  return {
    panchang: { ...DAILY_PANCHANG },
    cachedTodayHoroscopes,
    lastUpdatedLabel,
  };
}

export function parseOfflineContentCache(raw: string | null): OfflineContentCache {
  const fallback = createOfflineContentCache();
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<OfflineContentCache>;
    if (!parsed.panchang || !parsed.cachedTodayHoroscopes) return fallback;
    return {
      panchang: { ...fallback.panchang, ...parsed.panchang },
      cachedTodayHoroscopes: {
        ...fallback.cachedTodayHoroscopes,
        ...parsed.cachedTodayHoroscopes,
      },
      lastUpdatedLabel:
        typeof parsed.lastUpdatedLabel === 'string' && parsed.lastUpdatedLabel.trim()
          ? parsed.lastUpdatedLabel
          : fallback.lastUpdatedLabel,
    };
  } catch {
    return fallback;
  }
}

export function buildUserDataExportText(session: AppSessionData): string {
  const lines = [
    'Ask the Stars — Personal Data Export (Sample)',
    '===========================================',
    `Name: ${session.userName}`,
    `Phone: ${session.userPhone}`,
    `Email: ${session.userEmail}`,
    `Language: ${session.appLanguage}`,
    `Age 18+ Confirmed: ${session.isUnder18 ? 'No (Under 18)' : 'Yes (18+)'}`,
    `Birth Details Consent Accepted: ${session.birthConsentAccepted}`,
    `Guidance Interests: ${session.guidanceInterests.join(', ')}`,
    `Wallet Balance: ₹${session.walletBalanceInr}`,
    '',
    `Birth Profiles (${session.birthProfiles.length}):`,
    ...session.birthProfiles.map(
      (p) => `- ${p.name} (${p.relation}): ${p.birthDate} ${p.birthTime} · ${p.birthPlace}`,
    ),
    '',
    `Consultations (${session.consultations.length}):`,
    ...session.consultations.map(
      (c) =>
        `- ${c.astrologerName} [${c.channel}] · ₹${c.amountDeductedInr} · Refund: ${c.refundStatus ?? 'Not required'}`,
    ),
  ];
  return lines.join('\n');
}

const NAKSHATRAS = [
  'Ashwini',
  'Rohini',
  'Mrigashira',
  'Pushya',
  'Hasta',
  'Swati',
  'Anuradha',
  'Shravana',
  'Revati',
];

export function generateSampleKundli(input: KundliFormInput): KundliChartOutput {
  const dateParts = input.birthDate.split('-').map((n) => parseInt(n, 10) || 1);
  const timeParts = input.birthTime.split(':').map((n) => parseInt(n, 10) || 0);
  const placeSeed = input.birthPlace
    .trim()
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const year = dateParts[0] ?? 1996;
  const month = dateParts[1] ?? 1;
  const day = dateParts[2] ?? 1;
  const hour = timeParts[0] ?? 0;
  const minute = timeParts[1] ?? 0;

  const seed = Math.abs(year + month * 3 + day * 7 + hour * 2 + minute + placeSeed);
  const lagna = ZODIAC_SIGNS[seed % 12];
  const moonSign = ZODIAC_SIGNS[(seed + 4) % 12];
  const nakshatra = NAKSHATRAS[seed % NAKSHATRAS.length];

  const placements: PlanetaryPlacement[] = [
    {
      planet: 'Ascendant',
      house: 1,
      sign: lagna.name,
      degree: `${(seed % 28) + 1}° ${((seed * 7) % 59).toString().padStart(2, '0')}′`,
    },
    {
      planet: 'Sun',
      house: ((seed + 9) % 12) + 1,
      sign: ZODIAC_SIGNS[(seed + 9) % 12].name,
      degree: `${((seed + 11) % 28) + 1}° 18′`,
    },
    {
      planet: 'Moon',
      house: 4,
      sign: moonSign.name,
      degree: `${((seed + 5) % 28) + 1}° 42′`,
    },
    {
      planet: 'Mars',
      house: 3,
      sign: ZODIAC_SIGNS[(seed + 2) % 12].name,
      degree: `${((seed + 17) % 28) + 1}° 09′`,
    },
    {
      planet: 'Mercury',
      house: 6,
      sign: ZODIAC_SIGNS[(seed + 5) % 12].name,
      degree: `${((seed + 21) % 28) + 1}° 34′`,
    },
    {
      planet: 'Jupiter',
      house: 9,
      sign: ZODIAC_SIGNS[(seed + 8) % 12].name,
      degree: `${((seed + 3) % 28) + 1}° 51′`,
    },
    {
      planet: 'Venus',
      house: 7,
      sign: ZODIAC_SIGNS[(seed + 6) % 12].name,
      degree: `${((seed + 14) % 28) + 1}° 27′`,
    },
    {
      planet: 'Saturn',
      house: 11,
      sign: ZODIAC_SIGNS[(seed + 10) % 12].name,
      degree: `${((seed + 19) % 28) + 1}° 06′`,
    },
    {
      planet: 'Rahu',
      house: 2,
      sign: ZODIAC_SIGNS[(seed + 1) % 12].name,
      degree: `${((seed + 8) % 28) + 1}° 14′`,
    },
    {
      planet: 'Ketu',
      house: 8,
      sign: ZODIAC_SIGNS[(seed + 7) % 12].name,
      degree: `${((seed + 8) % 28) + 1}° 14′`,
    },
  ];

  const houseLabels = Array.from({ length: 12 }, (_, idx) => {
    const houseNum = idx + 1;
    const names = placements
      .filter((p) => p.house === houseNum)
      .map((p) => (p.planet === 'Ascendant' ? `Asc (${lagna.name.slice(0, 3)})` : p.planet))
      .join(' · ');
    return names ? `${houseNum}: ${names}` : `${houseNum}`;
  });

  return {
    name: input.name.trim(),
    birthDate: input.birthDate,
    birthTime: input.birthTime,
    birthPlace: input.birthPlace.trim(),
    lagna,
    moonSign,
    nakshatra,
    houseLabels,
    placements,
    dashaSummary: [
      `Active Mahadasha: Jupiter (Guru) — supports learning, mentorship, and steady growth.`,
      `Antardasha: Saturn (Shani) — rewards long-range discipline in career and savings.`,
      `Pratyantardasha: Mercury (Budha) — favors contracts, study, and clear dialogue.`,
    ],
    doshaSummary: [
      `Manglik Check: Low intensity — Mars in House 3 receives a balancing aspect from Jupiter.`,
      `Kaal Sarp Check: Not formed in this sample placement.`,
      `Sade Sati Phase: Mild transitional period; steady routines and mindful rest help.`,
    ],
  };
}
