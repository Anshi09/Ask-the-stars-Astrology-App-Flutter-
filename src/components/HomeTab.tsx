import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  MessageCircle,
  RotateCw,
  Sparkles,
  Sun,
  UserCheck,
  WifiOff,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  ASTROLOGY_ARTICLES,
  AstrologerProfile,
  AstrologyArticle,
  DAILY_PANCHANG,
  GuidanceInterest,
  HoroscopePeriod,
  OfflineContentCache,
  SAMPLE_ASTROLOGERS,
  ScheduledBooking,
  UI_TRANSLATIONS,
  ZODIAC_SIGNS,
  ZodiacSign,
} from '../data/astrologyData';
import {
  createOfflineContentCache,
  OFFLINE_CACHE_STORAGE_KEY,
  parseOfflineContentCache,
  sortAstrologersByInterests,
} from '../utils/astrologyLogic';
import { ZodiacGlyph } from './ZodiacGlyph';

interface HomeTabProps {
  accentColor: string;
  headingFontClass: string;
  surfaceStyle: React.CSSProperties;
  mutedSurfaceStyle: React.CSSProperties;
  appLanguage: AppLanguage;
  offerDismissed: boolean;
  guidanceInterests: GuidanceInterest[];
  followedIds: string[];
  blockedIds: string[];
  scheduledBookings: ReadonlyArray<ScheduledBooking>;
  onDismissOffer: () => void;
  onExploreAstrologers: () => void;
  onStartChat: (astrologer: AstrologerProfile) => void;
}

export function HomeTab({
  accentColor,
  headingFontClass,
  surfaceStyle,
  mutedSurfaceStyle,
  appLanguage,
  offerDismissed,
  guidanceInterests,
  followedIds,
  blockedIds,
  scheduledBookings,
  onDismissOffer,
  onExploreAstrologers,
  onStartChat,
}: HomeTabProps) {
  const [selectedSign, setSelectedSign] = useState<ZodiacSign>(ZODIAC_SIGNS[0]);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [detailSign, setDetailSign] = useState<ZodiacSign | null>(null);
  const [period, setPeriod] = useState<HoroscopePeriod>('today');
  const [activeArticle, setActiveArticle] = useState<AstrologyArticle | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof window !== 'undefined' ? !window.navigator.onLine : false,
  );
  const [offlineCache, setOfflineCache] = useState<OfflineContentCache>(() => {
    if (typeof window === 'undefined') return createOfflineContentCache();
    return parseOfflineContentCache(window.localStorage.getItem(OFFLINE_CACHE_STORAGE_KEY));
  });

  useEffect(() => {
    const refreshCache = () => {
      const now = new Date();
      const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const fresh = createOfflineContentCache(`Today, ${time}`);
      setOfflineCache(fresh);
      try {
        window.localStorage.setItem(OFFLINE_CACHE_STORAGE_KEY, JSON.stringify(fresh));
      } catch {
        // Ignore storage errors
      }
    };

    if (typeof window !== 'undefined' && window.navigator.onLine) {
      refreshCache();
    }

    const handleOnline = () => {
      setIsOffline(false);
      refreshCache();
    };
    const handleOffline = () => {
      setIsOffline(true);
      try {
        setOfflineCache(
          parseOfflineContentCache(window.localStorage.getItem(OFFLINE_CACHE_STORAGE_KEY)),
        );
      } catch {
        // Keep current cache
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const labels = UI_TRANSLATIONS[appLanguage];

  const handleCardFlip = (sign: ZodiacSign) => {
    setSelectedSign(sign);
    setFlippedIds((prev) => ({
      ...prev,
      [sign.id]: !prev[sign.id],
    }));
  };

  const panchangData = isOffline ? offlineCache.panchang : DAILY_PANCHANG;
  const activeCopy =
    period === 'today'
      ? isOffline
        ? offlineCache.cachedTodayHoroscopes[selectedSign.id] ?? selectedSign.horoscope
        : selectedSign.horoscope
      : period === 'tomorrow'
        ? selectedSign.tomorrowHoroscope
        : selectedSign.weeklyHoroscope;

  const followedAstrologers = SAMPLE_ASTROLOGERS.filter(
    (a) => followedIds.includes(a.id) && !blockedIds.includes(a.id),
  );

  const recommendedAstrologers = sortAstrologersByInterests(
    SAMPLE_ASTROLOGERS.filter((a) => !blockedIds.includes(a.id)),
    guidanceInterests,
  ).slice(0, 3);

  return (
    <div className="space-y-8">
      <div>
        <h1 className={`${headingFontClass} text-3xl sm:text-4xl font-bold tracking-tight`}>
          {labels.homeTitle}
        </h1>
        <p className="text-sm opacity-75 mt-1">{labels.homeSubtitle}</p>
      </div>

      {/* Dismissible Introductory Offer Banner */}
      {!offerDismissed && (
        <aside
          aria-label="Special offer"
          style={{
            ...surfaceStyle,
            backgroundColor: `${accentColor}1C`,
            borderColor: `${accentColor}55`,
          }}
          className="rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${accentColor}28`, color: accentColor }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold">First chat at a discounted rate</p>
              <p className="text-xs opacity-80 mt-0.5">
                Start your first live consultation with introductory per-minute pricing.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            <button
              type="button"
              onClick={onExploreAstrologers}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: accentColor,
                color: '#111116',
              }}
            >
              Explore Astrologers
            </button>
            <button
              type="button"
              onClick={onDismissOffer}
              aria-label="Dismiss offer banner"
              className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </aside>
      )}

      {/* Daily Panchang Card */}
      <section
        aria-label={labels.panchangTitle}
        style={surfaceStyle}
        className="rounded-3xl p-6 space-y-4"
        data-testid="daily-panchang-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Sun className="w-5 h-5" style={{ color: accentColor }} />
            <h2 className={`${headingFontClass} text-xl font-bold`}>{labels.panchangTitle}</h2>
          </div>
          <span className="text-xs font-medium opacity-75">{panchangData.dateLabel}</span>
        </div>

        {isOffline && (
          <div
            role="status"
            data-testid="panchang-offline-badge"
            className="rounded-xl px-3.5 py-2 bg-amber-500/15 border border-amber-400/30 text-xs font-semibold text-amber-300 inline-flex items-center gap-2"
          >
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>Offline, showing last updated ({offlineCache.lastUpdatedLabel})</span>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {[
            { label: 'Tithi', value: panchangData.tithi },
            { label: 'Nakshatra', value: panchangData.nakshatra },
            { label: 'Yoga', value: panchangData.yoga },
            { label: 'Karan', value: panchangData.karan },
            { label: 'Sunrise', value: panchangData.sunrise },
            { label: 'Sunset', value: panchangData.sunset },
          ].map((item) => (
            <div key={item.label} style={mutedSurfaceStyle} className="rounded-2xl p-3 space-y-1">
              <p className="opacity-65">{item.label}</p>
              <p className="font-semibold leading-snug tabular-nums">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Following & Upcoming Scheduled Sessions Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section
          aria-label={labels.followingTitle}
          style={surfaceStyle}
          className="rounded-3xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5" style={{ color: accentColor }} />
              <h2 className={`${headingFontClass} text-xl font-bold`}>{labels.followingTitle}</h2>
            </div>
            <button
              type="button"
              onClick={onExploreAstrologers}
              className="text-xs font-semibold cursor-pointer"
              style={{ color: accentColor }}
            >
              Browse All
            </button>
          </div>

          {followedAstrologers.length === 0 ? (
            <p className="text-sm opacity-75">
              Follow an astrologer from their profile to see live online alerts here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {followedAstrologers.map((astro) => (
                <div
                  key={astro.id}
                  style={mutedSurfaceStyle}
                  className="rounded-2xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold truncate">{astro.name}</p>
                      {astro.isOnline ? (
                        <span className="text-[11px] font-semibold text-emerald-400">
                          ● Now online
                        </span>
                      ) : (
                        <span className="text-[11px] opacity-65">Offline</span>
                      )}
                    </div>
                    <p className="text-xs opacity-75 truncate">
                      {astro.specialties.join(' · ')} · ₹{astro.pricePerMinute}/min
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartChat(astro)}
                    className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
                    style={{ backgroundColor: accentColor, color: '#111116' }}
                  >
                    Chat
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section
          aria-label={labels.upcomingTitle}
          style={surfaceStyle}
          className="rounded-3xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-5 h-5" style={{ color: accentColor }} />
              <h2 className={`${headingFontClass} text-xl font-bold`}>{labels.upcomingTitle}</h2>
            </div>
            <span className="text-xs opacity-70 tabular-nums">{scheduledBookings.length} booked</span>
          </div>

          {scheduledBookings.length === 0 ? (
            <p className="text-sm opacity-75">
              Tap Schedule on any astrologer profile to book an upcoming date and time.
            </p>
          ) : (
            <div className="space-y-2.5">
              {scheduledBookings.map((booking) => (
                <div
                  key={booking.id}
                  style={mutedSurfaceStyle}
                  className="rounded-2xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{booking.astrologerName}</p>
                    <p className="text-xs opacity-75 tabular-nums">
                      {booking.date} at {booking.time} · {booking.topic}
                    </p>
                  </div>
                  <span
                    className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg shrink-0"
                    style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
                  >
                    {booking.bookingCode}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Astrologers Sorted by Quiz Interests */}
      <section aria-label="Recommended for your interests" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className={`${headingFontClass} text-xl font-bold`}>
              Matched to Your Guidance Interests
            </h2>
            <p className="text-xs opacity-75">
              Prioritized for: {guidanceInterests.length > 0 ? guidanceInterests.join(', ') : 'All topics'}
            </p>
          </div>
          <button
            type="button"
            onClick={onExploreAstrologers}
            className="text-xs font-semibold cursor-pointer"
            style={{ color: accentColor }}
          >
            See all astrologers
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendedAstrologers.map((astro) => (
            <div
              key={astro.id}
              style={surfaceStyle}
              className="rounded-2xl p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold truncate">{astro.name}</p>
                  <span className="text-xs font-bold tabular-nums" style={{ color: accentColor }}>
                    ₹{astro.pricePerMinute}/m
                  </span>
                </div>
                <p className="text-xs opacity-75 mt-1">{astro.specialties.join(' · ')}</p>
                <p className="text-xs opacity-70 mt-0.5 tabular-nums">
                  ★ {astro.rating.toFixed(1)} · {astro.isOnline ? 'Online' : 'Offline'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartChat(astro)}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: `${accentColor}24`, color: accentColor }}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Chat Now</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Daily Horoscope Spotlight with Today / Tomorrow / Weekly Tabs */}
      <section
        aria-label="Daily Horoscope"
        style={surfaceStyle}
        className="rounded-3xl p-6 sm:p-8 backdrop-blur-md transition-colors space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                ...mutedSurfaceStyle,
                color: accentColor,
                borderColor: `${accentColor}44`,
              }}
            >
              <ZodiacGlyph signId={selectedSign.id} className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide" style={{ color: accentColor }}>
                Daily Horoscope
              </p>
              <h2 className={`${headingFontClass} text-2xl font-bold`}>{selectedSign.name}</h2>
              <p className="text-xs opacity-70">{selectedSign.dateRange}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Horoscope timeframe"
              style={mutedSurfaceStyle}
              className="inline-flex items-center p-1 rounded-xl gap-1"
            >
              {(['today', 'tomorrow', 'weekly'] as const).map((tab) => {
                const active = period === tab;
                const label = tab === 'today' ? 'Today' : tab === 'tomorrow' ? 'Tomorrow' : 'Weekly';
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPeriod(tab)}
                    className="min-h-[36px] px-3.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
                    style={{
                      backgroundColor: active ? accentColor : 'transparent',
                      color: active ? '#111116' : undefined,
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setDetailSign(selectedSign)}
              className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-[0.98] whitespace-nowrap shrink-0"
              style={{
                backgroundColor: `${accentColor}24`,
                color: accentColor,
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: `${accentColor}44`,
              }}
            >
              <span>Full Reading</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {isOffline && (
          <div
            role="status"
            data-testid="horoscope-offline-badge"
            className="rounded-xl px-3.5 py-2 bg-amber-500/15 border border-amber-400/30 text-xs font-semibold text-amber-300 inline-flex items-center gap-2"
          >
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>Offline, showing last updated ({offlineCache.lastUpdatedLabel})</span>
          </div>
        )}

        <p className="text-base leading-relaxed opacity-90 max-w-3xl">{activeCopy}</p>

        <div className="pt-4 border-t border-current/10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs opacity-75 tabular-nums">
          <span>Element: {selectedSign.element}</span>
          <span aria-hidden="true">·</span>
          <span>Ruler: {selectedSign.rulingPlanet}</span>
          <span aria-hidden="true">·</span>
          <span>Lucky Number: {selectedSign.luckyNumber}</span>
          <span aria-hidden="true">·</span>
          <span>Color: {selectedSign.luckyColor}</span>
          <span aria-hidden="true">·</span>
          <span>Match: {selectedSign.compatibility}</span>
        </div>
      </section>

      {/* 12 Zodiac Sign Flip Grid */}
      <section aria-label="12 Zodiac Signs">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {ZODIAC_SIGNS.map((sign) => {
            const isFlipped = Boolean(flippedIds[sign.id]);
            const isSelected = selectedSign.id === sign.id;

            return (
              <article
                key={sign.id}
                className="perspective-1000 h-44 sm:h-48"
                data-testid={`zodiac-card-${sign.id}`}
              >
                <div
                  className={`relative w-full h-full preserve-3d transition-transform duration-500 ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleCardFlip(sign)}
                    aria-label={`Flip ${sign.name} card`}
                    aria-pressed={isFlipped}
                    style={{
                      ...surfaceStyle,
                      borderColor: isSelected ? accentColor : surfaceStyle.borderColor,
                      borderWidth: isSelected ? '1.5px' : '1px',
                    }}
                    className="absolute inset-0 backface-hidden w-full h-full rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer hover:brightness-105 transition-all"
                  >
                    <span style={{ color: accentColor }} aria-hidden="true">
                      <ZodiacGlyph signId={sign.id} className="w-8 h-8" />
                    </span>
                    <span className={`${headingFontClass} text-lg font-bold mt-1`}>
                      {sign.name}
                    </span>
                    <span className="text-xs opacity-70">{sign.dateRange}</span>
                  </button>

                  <div
                    style={{
                      ...surfaceStyle,
                      borderColor: accentColor,
                      borderWidth: '1.5px',
                    }}
                    className="absolute inset-0 backface-hidden rotate-y-180 w-full h-full rounded-2xl p-4 flex flex-col justify-between text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span style={{ color: accentColor }}>
                          <ZodiacGlyph signId={sign.id} className="w-5 h-5" />
                        </span>
                        <span className="text-sm font-bold">{sign.name}</span>
                      </div>
                      <span className="text-xs opacity-75">{sign.element}</span>
                    </div>

                    <p className="text-xs sm:text-sm font-medium leading-snug opacity-90">
                      {sign.shortTrait}
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-current/10">
                      <button
                        type="button"
                        onClick={() => handleCardFlip(sign)}
                        aria-label={`Flip ${sign.name} back`}
                        className="min-h-[36px] px-2.5 rounded-lg text-xs opacity-75 hover:opacity-100 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Flip</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailSign(sign)}
                        className="min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer"
                        style={{
                          backgroundColor: `${accentColor}26`,
                          color: accentColor,
                        }}
                      >
                        Reading
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3 Sample Astrology Basics Articles */}
      <section aria-label={labels.articlesTitle} className="space-y-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5" style={{ color: accentColor }} />
          <h2 className={`${headingFontClass} text-xl font-bold`}>{labels.articlesTitle}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ASTROLOGY_ARTICLES.map((article) => (
            <button
              key={article.id}
              type="button"
              onClick={() => setActiveArticle(article)}
              style={surfaceStyle}
              className="rounded-2xl p-5 text-left flex flex-col justify-between gap-3 cursor-pointer hover:brightness-105 transition-all"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-semibold" style={{ color: accentColor }}>
                  {article.category} · {article.readTime}
                </p>
                <h3 className={`${headingFontClass} text-lg font-bold leading-snug`}>
                  {article.title}
                </h3>
                <p className="text-xs opacity-75 leading-relaxed">{article.summary}</p>
              </div>
              <span className="text-xs font-semibold inline-flex items-center gap-1" style={{ color: accentColor }}>
                Read article <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Zodiac Detail Modal */}
      {detailSign && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="zodiac-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div
            style={surfaceStyle}
            className="w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center"
                  style={{
                    ...mutedSurfaceStyle,
                    color: accentColor,
                    borderColor: accentColor,
                    borderWidth: '1.5px',
                  }}
                >
                  <ZodiacGlyph signId={detailSign.id} className="w-8 h-8" />
                </div>
                <div>
                  <h3 id="zodiac-detail-title" className={`${headingFontClass} text-2xl font-bold`}>
                    {detailSign.name}
                  </h3>
                  <p className="text-xs opacity-75 mt-0.5">
                    {detailSign.dateRange} · {detailSign.element} · {detailSign.rulingPlanet}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailSign(null)}
                aria-label="Close zodiac detail"
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold" style={{ color: accentColor }}>
                Today&apos;s Guidance
              </h4>
              <p className="text-base leading-relaxed opacity-90">{detailSign.horoscope}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-current/10 text-sm">
              <div>
                <p className="text-xs opacity-65">Core Traits</p>
                <p className="font-medium mt-0.5">{detailSign.shortTrait}</p>
              </div>
              <div>
                <p className="text-xs opacity-65">Compatibility</p>
                <p className="font-medium mt-0.5">{detailSign.compatibility}</p>
              </div>
              <div>
                <p className="text-xs opacity-65">Lucky Number</p>
                <p className="font-medium mt-0.5 tabular-nums">{detailSign.luckyNumber}</p>
              </div>
              <div>
                <p className="text-xs opacity-65">Lucky Color</p>
                <p className="font-medium mt-0.5">{detailSign.luckyColor}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
        >
          <div
            style={surfaceStyle}
            className="w-full max-w-xl max-h-[85vh] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold" style={{ color: accentColor }}>
                  {activeArticle.category} · {activeArticle.readTime}
                </p>
                <h3 id="article-modal-title" className={`${headingFontClass} text-2xl font-bold mt-1`}>
                  {activeArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm sm:text-base leading-relaxed opacity-90">
              {activeArticle.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
