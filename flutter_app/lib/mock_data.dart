/// ============================================================================
/// MOCK DATA & DOMAIN MODELS FOR "ASK THE STARS"
/// Replace the sample lists and initial records in this file with API /
/// Firestore / Supabase repositories when connecting a production backend.
/// ============================================================================

class ZodiacSign {
  final String id;
  final String name;
  final String symbol;
  final String dateRange;
  final String element;
  final String rulingPlanet;
  final String shortTrait;
  final String todayHoroscope;
  final String tomorrowHoroscope;
  final String weeklyHoroscope;
  final int luckyNumber;
  final String luckyColor;
  final String compatibility;

  const ZodiacSign({
    required this.id,
    required this.name,
    required this.symbol,
    required this.dateRange,
    required this.element,
    required this.rulingPlanet,
    required this.shortTrait,
    required this.todayHoroscope,
    required this.tomorrowHoroscope,
    required this.weeklyHoroscope,
    required this.luckyNumber,
    required this.luckyColor,
    required this.compatibility,
  });
}

class AstrologerReview {
  final String reviewerName;
  final int rating;
  final String comment;
  final String dateLabel;

  const AstrologerReview({
    required this.reviewerName,
    required this.rating,
    required this.comment,
    required this.dateLabel,
  });
}

class AstrologerProfile {
  final String id;
  final String name;
  final List<String> specialties;
  final List<String> languages;
  final int yearsExperience;
  final int totalSessions;
  final bool isVerified;
  final double rating;
  final int reviewCount;
  final int pricePerMinute; // INR (₹) per minute
  final bool isOnline;
  final String about;
  final List<AstrologerReview> reviews;

  const AstrologerProfile({
    required this.id,
    required this.name,
    required this.specialties,
    required this.languages,
    required this.yearsExperience,
    required this.totalSessions,
    required this.isVerified,
    required this.rating,
    required this.reviewCount,
    required this.pricePerMinute,
    required this.isOnline,
    required this.about,
    required this.reviews,
  });
}

class RechargePack {
  final String id;
  final int amountInr;
  final int bonusInr;
  final String? badgeLabel;

  const RechargePack({
    required this.id,
    required this.amountInr,
    required this.bonusInr,
    this.badgeLabel,
  });

  int get totalCredit => amountInr + bonusInr;
}

class WalletTransaction {
  final String id;
  final String title;
  final String subtitle;
  final int amountInr;
  final bool isCredit;
  final String timestampLabel;

  const WalletTransaction({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.amountInr,
    required this.isCredit,
    required this.timestampLabel,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'subtitle': subtitle,
        'amountInr': amountInr,
        'isCredit': isCredit,
        'timestampLabel': timestampLabel,
      };

  factory WalletTransaction.fromJson(Map<String, dynamic> json) {
    return WalletTransaction(
      id: json['id'] as String? ?? '',
      title: json['title'] as String? ?? '',
      subtitle: json['subtitle'] as String? ?? '',
      amountInr: (json['amountInr'] as num?)?.toInt() ?? 0,
      isCredit: json['isCredit'] as bool? ?? true,
      timestampLabel: json['timestampLabel'] as String? ?? '',
    );
  }
}

const List<String> kSessionProblemReasons = [
  'no reply',
  'call dropped',
  'poor quality',
  'other',
];

const List<String> kRefundStatusStates = [
  'Not required',
  'Under review',
  'Refunded',
];

class ConsultationRecord {
  final String id;
  final String astrologerId;
  final String astrologerName;
  final String channel; // 'Chat' or 'Call'
  final int durationSeconds;
  final int amountDeductedInr;
  final int? ratingGiven;
  final String? ratingComment;
  final String refundStatus; // 'Not required', 'Under review', 'Refunded'
  final String? problemReason;
  final String? problemDetails;
  final String dateLabel;

  const ConsultationRecord({
    required this.id,
    required this.astrologerId,
    required this.astrologerName,
    required this.channel,
    required this.durationSeconds,
    required this.amountDeductedInr,
    this.ratingGiven,
    this.ratingComment,
    this.refundStatus = 'Not required',
    this.problemReason,
    this.problemDetails,
    required this.dateLabel,
  });

  ConsultationRecord copyWith({
    int? ratingGiven,
    String? ratingComment,
    String? refundStatus,
    String? problemReason,
    String? problemDetails,
  }) {
    return ConsultationRecord(
      id: id,
      astrologerId: astrologerId,
      astrologerName: astrologerName,
      channel: channel,
      durationSeconds: durationSeconds,
      amountDeductedInr: amountDeductedInr,
      ratingGiven: ratingGiven ?? this.ratingGiven,
      ratingComment: ratingComment ?? this.ratingComment,
      refundStatus: refundStatus ?? this.refundStatus,
      problemReason: problemReason ?? this.problemReason,
      problemDetails: problemDetails ?? this.problemDetails,
      dateLabel: dateLabel,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'astrologerId': astrologerId,
        'astrologerName': astrologerName,
        'channel': channel,
        'durationSeconds': durationSeconds,
        'amountDeductedInr': amountDeductedInr,
        'ratingGiven': ratingGiven,
        'ratingComment': ratingComment,
        'refundStatus': refundStatus,
        'problemReason': problemReason,
        'problemDetails': problemDetails,
        'dateLabel': dateLabel,
      };

  factory ConsultationRecord.fromJson(Map<String, dynamic> json) {
    return ConsultationRecord(
      id: json['id'] as String? ?? '',
      astrologerId: json['astrologerId'] as String? ?? '',
      astrologerName: json['astrologerName'] as String? ?? '',
      channel: json['channel'] as String? ?? 'Chat',
      durationSeconds: (json['durationSeconds'] as num?)?.toInt() ?? 0,
      amountDeductedInr: (json['amountDeductedInr'] as num?)?.toInt() ?? 0,
      ratingGiven: (json['ratingGiven'] as num?)?.toInt(),
      ratingComment: json['ratingComment'] as String?,
      refundStatus: json['refundStatus'] as String? ?? 'Not required',
      problemReason: json['problemReason'] as String?,
      problemDetails: json['problemDetails'] as String?,
      dateLabel: json['dateLabel'] as String? ?? '',
    );
  }
}

const List<String> kAstrologerCategories = [
  'All',
  'Love',
  'Career',
  'Health',
  'Finance',
  'Vedic',
  'Tarot',
];

const List<String> kAstrologerLanguages = [
  'All',
  'Hindi',
  'English',
  'Punjabi',
];

const List<RechargePack> kRechargePacks = [
  RechargePack(id: 'pack_99', amountInr: 99, bonusInr: 0),
  RechargePack(
    id: 'pack_249',
    amountInr: 249,
    bonusInr: 50,
    badgeLabel: 'First recharge bonus',
  ),
  RechargePack(id: 'pack_499', amountInr: 499, bonusInr: 75),
  RechargePack(id: 'pack_999', amountInr: 999, bonusInr: 200),
];

const List<WalletTransaction> kInitialTransactions = [
  WalletTransaction(
    id: 'tx_1',
    title: 'Welcome Wallet Credit',
    subtitle: 'Starter sample balance',
    amountInr: 120,
    isCredit: true,
    timestampLabel: 'Today, 09:00 AM',
  ),
  WalletTransaction(
    id: 'tx_2',
    title: 'Chat with Acharya Devika',
    subtitle: '2 min consultation',
    amountInr: 40,
    isCredit: false,
    timestampLabel: 'Yesterday, 07:45 PM',
  ),
];

const List<ConsultationRecord> kInitialConsultations = [
  ConsultationRecord(
    id: 'hist_1',
    astrologerId: 'a1',
    astrologerName: 'Acharya Devika Sharma',
    channel: 'Chat',
    durationSeconds: 180,
    amountDeductedInr: 60,
    ratingGiven: 5,
    ratingComment: 'Very helpful and structured chart reading.',
    refundStatus: 'Not required',
    dateLabel: 'Yesterday, 07:45 PM',
  ),
  ConsultationRecord(
    id: 'hist_2',
    astrologerId: 'a4',
    astrologerName: 'Gurpreet Kaur Gill',
    channel: 'Call',
    durationSeconds: 120,
    amountDeductedInr: 36,
    ratingGiven: 4,
    refundStatus: 'Refunded',
    problemReason: 'call dropped',
    dateLabel: '2 days ago',
  ),
];

const List<String> kSampleAstrologerReplies = [
  'I see a strong Jupiter transit influencing your chart over the next few weeks. Focus on steady action.',
  'Your Moon placement highlights emotional clarity right now. Avoid rushing major financial commitments before Friday.',
  'In your current Dasha window, communication with mentors or family brings helpful answers.',
  'A balanced routine around sunrise will support both your energy and focus this month.',
];

const List<ZodiacSign> kZodiacSigns = [
  ZodiacSign(
    id: 'aries',
    name: 'Aries',
    symbol: '♈',
    dateRange: 'Mar 21 – Apr 19',
    element: 'Fire',
    rulingPlanet: 'Mars',
    shortTrait: 'Bold, pioneering & radiant',
    todayHoroscope:
        'Mars aligns cleanly with your creative sector today. Trust a decisive first step on a stalled project, and leave room for candid evening conversations.',
    tomorrowHoroscope:
        'Tomorrow brings calm momentum around finances. Review one recurring expense and reserve your afternoon for focused planning.',
    weeklyHoroscope:
        'This week highlights leadership and fresh starts. Midweek favors career outreach, while the weekend restores balance through outdoor time.',
    luckyNumber: 9,
    luckyColor: 'Crimson Amber',
    compatibility: 'Leo & Sagittarius',
  ),
  ZodiacSign(
    id: 'taurus',
    name: 'Taurus',
    symbol: '♉',
    dateRange: 'Apr 20 – May 20',
    element: 'Earth',
    rulingPlanet: 'Venus',
    shortTrait: 'Grounded, patient & artistic',
    todayHoroscope:
        'Venus brings calm clarity to financial and domestic choices. Slow down around midday to notice an overlooked detail that pays off later.',
    tomorrowHoroscope:
        'A warm message from a friend brightens tomorrow morning. Lean into creative craft or cooking to unwind.',
    weeklyHoroscope:
        'Steady progress defines your week. Long-term savings and home comfort benefit from thoughtful, unhurried decisions.',
    luckyNumber: 6,
    luckyColor: 'Emerald Moss',
    compatibility: 'Virgo & Capricorn',
  ),
  ZodiacSign(
    id: 'gemini',
    name: 'Gemini',
    symbol: '♊',
    dateRange: 'May 21 – Jun 20',
    element: 'Air',
    rulingPlanet: 'Mercury',
    shortTrait: 'Curious, witty & adaptable',
    todayHoroscope:
        'Mercury sparks lively exchanges and unexpected invitations. Write down your brightest afternoon thoughts before jumping between tasks.',
    tomorrowHoroscope:
        'Tomorrow favors short trips, study, and wrapping up unanswered messages with clarity.',
    weeklyHoroscope:
        'Curiosity opens doors across work and social circles this week. Prioritize depth over juggling too many commitments.',
    luckyNumber: 5,
    luckyColor: 'Citrine Yellow',
    compatibility: 'Libra & Aquarius',
  ),
  ZodiacSign(
    id: 'cancer',
    name: 'Cancer',
    symbol: '♋',
    dateRange: 'Jun 21 – Jul 22',
    element: 'Water',
    rulingPlanet: 'Moon',
    shortTrait: 'Intuitive, nurturing & loyal',
    todayHoroscope:
        'Lunar tides heighten your empathy and inner compass. Protect your quiet morning rhythm and share appreciation with someone close to home.',
    tomorrowHoroscope:
        'Tomorrow invites practical reflection on personal goals. Trust your first instinct when choosing between two offers.',
    weeklyHoroscope:
        'Home, emotional renewal, and trusted alliances take center stage. Midweek brings reassuring news regarding a family matter.',
    luckyNumber: 2,
    luckyColor: 'Pearl Silver',
    compatibility: 'Scorpio & Pisces',
  ),
  ZodiacSign(
    id: 'leo',
    name: 'Leo',
    symbol: '♌',
    dateRange: 'Jul 23 – Aug 22',
    element: 'Fire',
    rulingPlanet: 'Sun',
    shortTrait: 'Warm, charismatic & expressive',
    todayHoroscope:
        'Solar warmth amplifies your leadership and generosity. A collaborative effort blossoms when you invite others onto the stage beside you.',
    tomorrowHoroscope:
        'Tomorrow rewards quiet preparation behind the scenes before a busy presentation later in the week.',
    weeklyHoroscope:
        'Creative visibility rises steadily. Balance public ambition with restful evenings so your vitality stays high.',
    luckyNumber: 1,
    luckyColor: 'Burnished Gold',
    compatibility: 'Aries & Sagittarius',
  ),
  ZodiacSign(
    id: 'virgo',
    name: 'Virgo',
    symbol: '♍',
    dateRange: 'Aug 23 – Sep 22',
    element: 'Earth',
    rulingPlanet: 'Mercury',
    shortTrait: 'Discerning, thoughtful & precise',
    todayHoroscope:
        'Today favors gentle refinement over perfectionism. Tidying one lingering routine frees up surprising mental space by dusk.',
    tomorrowHoroscope:
        'Tomorrow brings constructive feedback from a colleague that sharpens your next milestone.',
    weeklyHoroscope:
        'Wellness habits and organized workflows yield measurable rewards this week. Celebrate small consistent wins.',
    luckyNumber: 8,
    luckyColor: 'Sage Olive',
    compatibility: 'Taurus & Capricorn',
  ),
  ZodiacSign(
    id: 'libra',
    name: 'Libra',
    symbol: '♎',
    dateRange: 'Sep 23 – Oct 22',
    element: 'Air',
    rulingPlanet: 'Venus',
    shortTrait: 'Diplomatic, graceful & fair',
    todayHoroscope:
        'Harmony flows through partnerships when you state your preferences openly. Seek beauty in music, art, or an unhurried walk.',
    tomorrowHoroscope:
        'Tomorrow encourages clear agreements in shared projects or finances.',
    weeklyHoroscope:
        'Relationships deepen through honest dialogue. A social gathering near Friday sparks inspiring new ideas.',
    luckyNumber: 7,
    luckyColor: 'Rose Quartz',
    compatibility: 'Gemini & Aquarius',
  ),
  ZodiacSign(
    id: 'scorpio',
    name: 'Scorpio',
    symbol: '♏',
    dateRange: 'Oct 23 – Nov 21',
    element: 'Water',
    rulingPlanet: 'Pluto',
    shortTrait: 'Magnetic, perceptive & deep',
    todayHoroscope:
        'Your intuition reads beneath surface words with ease. Channel deep focus into research or personal renewal rather than second-guessing.',
    tomorrowHoroscope:
        'Tomorrow reveals a subtle clue that simplifies a complex decision at work.',
    weeklyHoroscope:
        'Transformation feels grounded this week. Let go of outdated routines to make room for meaningful growth.',
    luckyNumber: 4,
    luckyColor: 'Obsidian Plum',
    compatibility: 'Cancer & Pisces',
  ),
  ZodiacSign(
    id: 'sagittarius',
    name: 'Sagittarius',
    symbol: '♐',
    dateRange: 'Nov 22 – Dec 21',
    element: 'Fire',
    rulingPlanet: 'Jupiter',
    shortTrait: 'Optimistic, adventurous & wise',
    todayHoroscope:
        'Jupiter widens your horizon through learning or travel planning. An honest conversation opens a promising new perspective.',
    tomorrowHoroscope:
        'Tomorrow brings upbeat energy for teaching, writing, or exploring a fresh skill.',
    weeklyHoroscope:
        'Optimism attracts helpful mentors this week. Keep schedules realistic so spontaneity still has room.',
    luckyNumber: 3,
    luckyColor: 'Royal Indigo',
    compatibility: 'Aries & Leo',
  ),
  ZodiacSign(
    id: 'capricorn',
    name: 'Capricorn',
    symbol: '♑',
    dateRange: 'Dec 22 – Jan 19',
    element: 'Earth',
    rulingPlanet: 'Saturn',
    shortTrait: 'Steadfast, strategic & wise',
    todayHoroscope:
        'Saturn rewards steady craftsmanship and long-range patience. Acknowledge how far your discipline has carried you before setting the next goal.',
    tomorrowHoroscope:
        'Tomorrow supports structured financial planning and clearing overdue administrative tasks.',
    weeklyHoroscope:
        'Career authority strengthens through calm reliability. Make time for family warmth over the weekend.',
    luckyNumber: 10,
    luckyColor: 'Slate Charcoal',
    compatibility: 'Taurus & Virgo',
  ),
  ZodiacSign(
    id: 'aquarius',
    name: 'Aquarius',
    symbol: '♒',
    dateRange: 'Jan 20 – Feb 18',
    element: 'Air',
    rulingPlanet: 'Uranus',
    shortTrait: 'Inventive, humanitarian & free',
    todayHoroscope:
        'Original ideas arrive through community and shared curiosity. Dare to propose an unconventional approach that simplifies things for everyone.',
    tomorrowHoroscope:
        'Tomorrow connects you with peers who share your long-term vision.',
    weeklyHoroscope:
        'Innovation and teamwork align smoothly this week. Guard your sleep schedule amid exciting brainstorming.',
    luckyNumber: 11,
    luckyColor: 'Electric Teal',
    compatibility: 'Gemini & Libra',
  ),
  ZodiacSign(
    id: 'pisces',
    name: 'Pisces',
    symbol: '♓',
    dateRange: 'Feb 19 – Mar 20',
    element: 'Water',
    rulingPlanet: 'Neptune',
    shortTrait: 'Dreamy, compassionate & poetic',
    todayHoroscope:
        'Neptune softens sharp edges and enriches creative imagination. Pay attention to recurring symbols in dreams or art today.',
    tomorrowHoroscope:
        'Tomorrow brings gentle emotional closure and renewed creative clarity.',
    weeklyHoroscope:
        'Compassion and intuition guide you effortlessly this week. Pair creative inspiration with one grounded daily habit.',
    luckyNumber: 12,
    luckyColor: 'Seafoam Mist',
    compatibility: 'Cancer & Scorpio',
  ),
];

const List<AstrologerProfile> kSampleAstrologers = [
  AstrologerProfile(
    id: 'a1',
    name: 'Acharya Devika Sharma',
    specialties: ['Vedic', 'Love', 'Career'],
    languages: ['Hindi', 'English'],
    yearsExperience: 14,
    totalSessions: 4820,
    isVerified: true,
    rating: 4.9,
    reviewCount: 1240,
    pricePerMinute: 20,
    isOnline: true,
    about:
        'Acharya Devika Sharma has guided over 12,000 seekers using Parashari Kundli analysis, Vimshottari Dasha timing, and relationship synastry.',
    reviews: [
      AstrologerReview(
        reviewerName: 'Rohan K.',
        rating: 5,
        comment: 'Clear timeline on my job switch and very patient with follow-up questions.',
        dateLabel: '2 days ago',
      ),
      AstrologerReview(
        reviewerName: 'Sneha P.',
        rating: 5,
        comment: 'Accurate Kundli breakdown and practical remedies without any fear-mongering.',
        dateLabel: '1 week ago',
      ),
    ],
  ),
  AstrologerProfile(
    id: 'a2',
    name: 'Pt. Harpreet Singh Bedi',
    specialties: ['Vedic', 'Finance', 'Career'],
    languages: ['Punjabi', 'Hindi', 'English'],
    yearsExperience: 18,
    totalSessions: 3610,
    isVerified: true,
    rating: 4.9,
    reviewCount: 980,
    pricePerMinute: 25,
    isOnline: true,
    about:
        'Specialist in wealth houses, business Muhurta, and Saturn transit strategies with 18 years of consultation experience.',
    reviews: [
      AstrologerReview(
        reviewerName: 'Manpreet S.',
        rating: 5,
        comment: 'Helped me time my business expansion with calm, grounded advice.',
        dateLabel: '3 days ago',
      ),
      AstrologerReview(
        reviewerName: 'Ananya V.',
        rating: 4,
        comment: 'Detailed explanation of my 10th house and upcoming Dasha shift.',
        dateLabel: '2 weeks ago',
      ),
    ],
  ),
  AstrologerProfile(
    id: 'a3',
    name: 'Meera Krishnan',
    specialties: ['Health', 'Vedic', 'Career'],
    languages: ['English', 'Hindi'],
    yearsExperience: 12,
    totalSessions: 2190,
    isVerified: true,
    rating: 4.8,
    reviewCount: 745,
    pricePerMinute: 18,
    isOnline: false,
    about:
        'Combines Nakshatra wellness astrology with career counseling to help clients align daily routines and work goals.',
    reviews: [
      AstrologerReview(
        reviewerName: 'Vikram D.',
        rating: 5,
        comment: 'Thoughtful and reassuring session on work-life balance.',
        dateLabel: '5 days ago',
      ),
    ],
  ),
  AstrologerProfile(
    id: 'a4',
    name: 'Gurpreet Kaur Gill',
    specialties: ['Tarot', 'Love', 'Health'],
    languages: ['Punjabi', 'English'],
    yearsExperience: 9,
    totalSessions: 1840,
    isVerified: true,
    rating: 4.7,
    reviewCount: 615,
    pricePerMinute: 18,
    isOnline: true,
    about:
        'Intuitive Tarot reader and lunar cycle counselor focused on emotional clarity, relationships, and mindful personal growth.',
    reviews: [
      AstrologerReview(
        reviewerName: 'Simran T.',
        rating: 5,
        comment: 'Her Tarot spread gave me instant clarity during a tough week.',
        dateLabel: 'Yesterday',
      ),
      AstrologerReview(
        reviewerName: 'Kabir M.',
        rating: 4,
        comment: 'Warm, empathetic, and straight to the point.',
        dateLabel: '6 days ago',
      ),
    ],
  ),
  AstrologerProfile(
    id: 'a5',
    name: 'Julian Vance',
    specialties: ['Tarot', 'Finance', 'Love'],
    languages: ['English'],
    yearsExperience: 11,
    totalSessions: 2530,
    isVerified: true,
    rating: 4.8,
    reviewCount: 830,
    pricePerMinute: 30,
    isOnline: false,
    about:
        'Western natal astrologer and Tarot advisor guiding Saturn returns, financial cycles, and relationship dynamics.',
    reviews: [
      AstrologerReview(
        reviewerName: 'Nadia L.',
        rating: 5,
        comment: 'Deeply insightful reading on my Venus transit and long-term partnership.',
        dateLabel: '4 days ago',
      ),
    ],
  ),
  AstrologerProfile(
    id: 'a6',
    name: 'Acharya Raghav Joshi',
    specialties: ['Finance', 'Vedic', 'Health'],
    languages: ['Hindi', 'English'],
    yearsExperience: 16,
    totalSessions: 1490,
    isVerified: false,
    rating: 4.6,
    reviewCount: 520,
    pricePerMinute: 15,
    isOnline: true,
    about:
        'Focused on Prashna horary charts, planetary Dosha remedies, and financial decision windows.',
    reviews: [
      AstrologerReview(
        reviewerName: 'Deepak R.',
        rating: 5,
        comment: 'Very affordable and insightful Prashna reading.',
        dateLabel: '1 week ago',
      ),
    ],
  ),
];

/// Mutable sample review cache so new ratings/comments appear immediately in mock data.
final Map<String, List<AstrologerReview>> kRuntimeAstrologerReviews = {};

// ============================================================================
// ONBOARDING, PANCHANG, ARTICLES, BIRTH PROFILES, OFFERS, FAQS & LEGAL DATA
// ============================================================================

class IntroSlide {
  final String title;
  final String subtitle;

  const IntroSlide({required this.title, required this.subtitle});
}

class BirthProfile {
  final String id;
  final String relation; // Self, Spouse, Child, Parent
  final String name;
  final String birthDate;
  final String birthTime;
  final String birthPlace;

  const BirthProfile({
    required this.id,
    required this.relation,
    required this.name,
    required this.birthDate,
    required this.birthTime,
    required this.birthPlace,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'relation': relation,
        'name': name,
        'birthDate': birthDate,
        'birthTime': birthTime,
        'birthPlace': birthPlace,
      };

  factory BirthProfile.fromJson(Map<String, dynamic> json) => BirthProfile(
        id: json['id'] as String? ?? '',
        relation: json['relation'] as String? ?? 'Self',
        name: json['name'] as String? ?? '',
        birthDate: json['birthDate'] as String? ?? '',
        birthTime: json['birthTime'] as String? ?? '',
        birthPlace: json['birthPlace'] as String? ?? '',
      );
}

class ScheduledBooking {
  final String id;
  final String bookingCode;
  final String astrologerId;
  final String astrologerName;
  final String date;
  final String time;
  final String topic;

  const ScheduledBooking({
    required this.id,
    required this.bookingCode,
    required this.astrologerId,
    required this.astrologerName,
    required this.date,
    required this.time,
    required this.topic,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'bookingCode': bookingCode,
        'astrologerId': astrologerId,
        'astrologerName': astrologerName,
        'date': date,
        'time': time,
        'topic': topic,
      };

  factory ScheduledBooking.fromJson(Map<String, dynamic> json) =>
      ScheduledBooking(
        id: json['id'] as String? ?? '',
        bookingCode: json['bookingCode'] as String? ?? '',
        astrologerId: json['astrologerId'] as String? ?? '',
        astrologerName: json['astrologerName'] as String? ?? '',
        date: json['date'] as String? ?? '',
        time: json['time'] as String? ?? '',
        topic: json['topic'] as String? ?? '',
      );
}

class AppNotificationItem {
  final String id;
  final String type; // chat, horoscope, offer
  final String title;
  final String body;
  final String timeLabel;
  final bool unread;

  const AppNotificationItem({
    required this.id,
    required this.type,
    required this.title,
    required this.body,
    required this.timeLabel,
    required this.unread,
  });

  AppNotificationItem copyWith({bool? unread}) => AppNotificationItem(
        id: id,
        type: type,
        title: title,
        body: body,
        timeLabel: timeLabel,
        unread: unread ?? this.unread,
      );
}

class PanchangInfo {
  final String dateLabel;
  final String tithi;
  final String nakshatra;
  final String yoga;
  final String karan;
  final String sunrise;
  final String sunset;

  const PanchangInfo({
    required this.dateLabel,
    required this.tithi,
    required this.nakshatra,
    required this.yoga,
    required this.karan,
    required this.sunrise,
    required this.sunset,
  });
}

class AstrologyArticle {
  final String id;
  final String title;
  final String readTime;
  final String category;
  final String summary;
  final List<String> paragraphs;

  const AstrologyArticle({
    required this.id,
    required this.title,
    required this.readTime,
    required this.category,
    required this.summary,
    required this.paragraphs,
  });
}

class RemedyItem {
  final String planet;
  final String gemstone;
  final String metal;
  final String day;
  final String guidance;

  const RemedyItem({
    required this.planet,
    required this.gemstone,
    required this.metal,
    required this.day,
    required this.guidance,
  });
}

class CouponDefinition {
  final String code;
  final int discountPercent;
  final bool firstRechargeOnly;
  final String description;

  const CouponDefinition({
    required this.code,
    required this.discountPercent,
    required this.firstRechargeOnly,
    required this.description,
  });
}

class FaqItem {
  final String question;
  final String answer;

  const FaqItem({required this.question, required this.answer});
}

class LegalDocument {
  final String id;
  final String title;
  final List<String> sections;

  const LegalDocument({
    required this.id,
    required this.title,
    required this.sections,
  });
}

const List<IntroSlide> kIntroSlides = [
  IntroSlide(
    title: 'Connect with Trusted Astrologers',
    subtitle: 'Browse Vedic, Tarot, Career, and Relationship specialists anytime.',
  ),
  IntroSlide(
    title: 'Daily Panchang & Birth Charts',
    subtitle: 'Track daily planetary timings and multi-profile Kundli insights.',
  ),
  IntroSlide(
    title: 'Transparent Wallet & Scheduling',
    subtitle: 'Pay per minute only while chatting, or book sessions in advance.',
  ),
];

const List<String> kGuidanceInterests = [
  'Love',
  'Career',
  'Health',
  'Finance',
  'Family',
  'Spiritual',
];

const List<String> kBirthRelationOptions = [
  'Self',
  'Spouse',
  'Child',
  'Parent',
];

const PanchangInfo kDailyPanchang = PanchangInfo(
  dateLabel: 'Sample Panchang · Today',
  tithi: 'Shukla Paksha Panchami',
  nakshatra: 'Rohini (until 06:42 PM)',
  yoga: 'Saubhagya',
  karan: 'Bava',
  sunrise: '06:18 AM',
  sunset: '06:04 PM',
);

const List<AstrologyArticle> kAstrologyArticles = [
  AstrologyArticle(
    id: 'art_houses',
    title: 'Understanding the 12 Houses in a Birth Chart',
    readTime: '4 min read',
    category: 'Vedic Basics',
    summary: 'How each house frames career, family, health, and personal purpose.',
    paragraphs: [
      'A North Indian Kundli organizes the sky at birth into twelve distinct houses anchored by the Ascendant (Lagna) at the top diamond.',
      'The 1st, 5th, and 9th houses form the Dharma trine representing vitality, creativity, and higher wisdom. Meanwhile, the 2nd, 6th, and 10th houses highlight wealth, daily routines, and vocation.',
      'Reading planetary transits alongside house rulers gives a balanced view of timing rather than isolated predictions.',
    ],
  ),
  AstrologyArticle(
    id: 'art_moon',
    title: 'Moon Sign vs. Sun Sign: Why Both Matter',
    readTime: '3 min read',
    category: 'Chart Foundations',
    summary: 'Explore how lunar placement shapes emotional instincts and Dasha timing.',
    paragraphs: [
      'While Sun signs describe outer drive and seasonal identity, Vedic astrology places central focus on the Moon sign (Rashi) and Nakshatra.',
      'Your Moon degree determines the starting Vimshottari Mahadasha sequence and reveals how you process calm, stress, and close relationships.',
      'Checking both Moon and Ascendant readings provides a fuller daily perspective.',
    ],
  ),
  AstrologyArticle(
    id: 'art_panchang',
    title: 'How to Read Daily Panchang Elements',
    readTime: '3 min read',
    category: 'Daily Practice',
    summary: 'A beginner guide to Tithi, Nakshatra, Yoga, Karan, and solar timings.',
    paragraphs: [
      'Panchang translates to five limbs of time: Tithi (lunar day), Vara (weekday), Nakshatra (lunar mansion), Yoga (luni-solar combination), and Karan (half-tithi).',
      'Many practitioners review sunrise and sunset anchors alongside Nakshatra shifts to pick calm windows for study, travel, or important discussions.',
      'Consistent daily reflection helps you spot personal rhythms over the lunar month.',
    ],
  ),
];

const List<RemedyItem> kGemstoneRemedies = [
  RemedyItem(
    planet: 'Jupiter (Guru)',
    gemstone: 'Yellow Sapphire (Pukhraj)',
    metal: 'Gold',
    day: 'Thursday morning',
    guidance: 'Traditionally associated with clarity in study, mentorship, and steady planning.',
  ),
  RemedyItem(
    planet: 'Venus (Shukra)',
    gemstone: 'Opal or White Zircon',
    metal: 'Silver',
    day: 'Friday morning',
    guidance: 'Associated with creative harmony, diplomacy, and domestic comfort.',
  ),
  RemedyItem(
    planet: 'Mercury (Budha)',
    gemstone: 'Emerald (Panna)',
    metal: 'Gold or Silver',
    day: 'Wednesday morning',
    guidance: 'Linked with clear communication, analytical work, and balanced decisions.',
  ),
];

const List<CouponDefinition> kSampleCoupons = [
  CouponDefinition(
    code: 'FIRST50',
    discountPercent: 50,
    firstRechargeOnly: true,
    description: '50% off your first wallet recharge',
  ),
  CouponDefinition(
    code: 'WEEKEND10',
    discountPercent: 10,
    firstRechargeOnly: false,
    description: '10% instant discount on any pack',
  ),
];

const List<AppNotificationItem> kInitialNotifications = [
  AppNotificationItem(
    id: 'n1',
    type: 'chat',
    title: 'Acharya Devika Sharma is now online',
    body: 'Available for Vedic and Career consultations at ₹20/min.',
    timeLabel: '2m ago',
    unread: true,
  ),
  AppNotificationItem(
    id: 'n2',
    type: 'horoscope',
    title: 'Daily horoscope ready',
    body: 'Your Today, Tomorrow, and Weekly guidance has been refreshed.',
    timeLabel: '1h ago',
    unread: true,
  ),
  AppNotificationItem(
    id: 'n3',
    type: 'chat',
    title: 'Chat session ended',
    body: 'Your consultation summary with Gurpreet Kaur Gill is saved.',
    timeLabel: 'Yesterday',
    unread: false,
  ),
  AppNotificationItem(
    id: 'n4',
    type: 'offer',
    title: 'Offer expiring soon',
    body: 'Use sample code FIRST50 before midnight on your first recharge.',
    timeLabel: 'Yesterday',
    unread: false,
  ),
];

const List<BirthProfile> kInitialBirthProfiles = [
  BirthProfile(
    id: 'bp_self',
    relation: 'Self',
    name: 'Aarav Mehta',
    birthDate: '1996-08-14',
    birthTime: '09:30',
    birthPlace: 'Jaipur, India',
  ),
  BirthProfile(
    id: 'bp_spouse',
    relation: 'Spouse',
    name: 'Meera Mehta',
    birthDate: '1997-11-22',
    birthTime: '17:15',
    birthPlace: 'Pune, India',
  ),
];

const List<ScheduledBooking> kInitialScheduledBookings = [
  ScheduledBooking(
    id: 'sched_seed',
    bookingCode: 'AST-4082',
    astrologerId: 'a2',
    astrologerName: 'Pt. Harpreet Singh Bedi',
    date: 'Tomorrow',
    time: '11:30 AM',
    topic: 'Career & Business Muhurta',
  ),
];

const List<FaqItem> kHelpFaqs = [
  FaqItem(
    question: 'How does per-minute chat billing work?',
    answer:
        'Credits are deducted once per completed minute from your wallet balance. You receive a low-balance warning before reaching ₹0.',
  ),
  FaqItem(
    question: 'How do I save multiple family Kundli profiles?',
    answer:
        'Open the Kundli tab, tap Add Profile, and select Self, Spouse, Child, or Parent. Profiles stay saved locally for chart and Gun Milan checks.',
  ),
  FaqItem(
    question: 'Can I reschedule or review a booked session?',
    answer:
        'Scheduled sessions appear directly on the Home tab with your booking ID. Future backend integration can add calendar sync.',
  ),
  FaqItem(
    question: 'How do coupon codes apply during recharge?',
    answer:
        'Enter FIRST50 or WEEKEND10 in the Wallet tab before tapping a recharge pack to preview the sample discount.',
  ),
  FaqItem(
    question: 'How are chat summaries downloaded?',
    answer:
        'Open Chat History from your Profile tab, tap any session, and choose Download Summary to export or share a text summary.',
  ),
];

const List<LegalDocument> kLegalDocuments = [
  LegalDocument(
    id: 'terms',
    title: 'Terms & Conditions',
    sections: [
      'Replace with final legal text before publishing to the App Store or Google Play.',
      'These placeholder terms govern account access, per-minute wallet consultations, scheduling bookings, and user conduct across Ask the Stars.',
      'All sample features in this build operate locally using placeholder data without live payment processing.',
    ],
  ),
  LegalDocument(
    id: 'privacy',
    title: 'Privacy Policy',
    sections: [
      'Replace with final legal text describing real data collection, retention, and deletion workflows.',
      'Birth dates, times, places, notification preferences, and consultation history in this sample build are stored locally on your device.',
      'Account deletion requests trigger double confirmation prompts and record local deletion request state.',
    ],
  ),
  LegalDocument(
    id: 'refund',
    title: 'Refund Policy',
    sections: [
      'Replace with final legal text detailing wallet top-up, coupon, and Monthly Plus subscription refund eligibility.',
      'Any completed mock payments or gifted consultation packs in this preview represent simulated credits only.',
    ],
  ),
  LegalDocument(
    id: 'disclaimer',
    title: 'Disclaimer',
    sections: [
      'Astrology services are for guidance and entertainment and do not replace medical, legal, or financial advice.',
      'Replace with final legal text for regional compliance disclosures and gemstone/remedy disclaimers.',
    ],
  ),
];

class OfflineContentCache {
  final String panchangDateLabel;
  final String panchangTithi;
  final String panchangNakshatra;
  final String panchangYoga;
  final String panchangKaran;
  final String panchangSunrise;
  final String panchangSunset;
  final Map<String, String> cachedTodayHoroscopes;
  final String lastUpdatedLabel;

  const OfflineContentCache({
    required this.panchangDateLabel,
    required this.panchangTithi,
    required this.panchangNakshatra,
    required this.panchangYoga,
    required this.panchangKaran,
    required this.panchangSunrise,
    required this.panchangSunset,
    required this.cachedTodayHoroscopes,
    required this.lastUpdatedLabel,
  });

  Map<String, dynamic> toJson() => {
        'panchangDateLabel': panchangDateLabel,
        'panchangTithi': panchangTithi,
        'panchangNakshatra': panchangNakshatra,
        'panchangYoga': panchangYoga,
        'panchangKaran': panchangKaran,
        'panchangSunrise': panchangSunrise,
        'panchangSunset': panchangSunset,
        'cachedTodayHoroscopes': cachedTodayHoroscopes,
        'lastUpdatedLabel': lastUpdatedLabel,
      };

  factory OfflineContentCache.fromJson(Map<String, dynamic> json) {
    final rawHoroscopes =
        (json['cachedTodayHoroscopes'] as Map<String, dynamic>?) ?? {};
    return OfflineContentCache(
      panchangDateLabel:
          json['panchangDateLabel'] as String? ?? kDailyPanchang.dateLabel,
      panchangTithi: json['panchangTithi'] as String? ?? kDailyPanchang.tithi,
      panchangNakshatra:
          json['panchangNakshatra'] as String? ?? kDailyPanchang.nakshatra,
      panchangYoga: json['panchangYoga'] as String? ?? kDailyPanchang.yoga,
      panchangKaran: json['panchangKaran'] as String? ?? kDailyPanchang.karan,
      panchangSunrise:
          json['panchangSunrise'] as String? ?? kDailyPanchang.sunrise,
      panchangSunset:
          json['panchangSunset'] as String? ?? kDailyPanchang.sunset,
      cachedTodayHoroscopes:
          rawHoroscopes.map((k, v) => MapEntry(k, v.toString())),
      lastUpdatedLabel:
          json['lastUpdatedLabel'] as String? ?? 'Today, 09:00 AM',
    );
  }
}

