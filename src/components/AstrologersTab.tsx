import { useState } from 'react';
import {
  Ban,
  CalendarClock,
  CheckCircle2,
  Flag,
  Heart,
  MessageCircle,
  MoreVertical,
  Phone,
  Search,
  Star,
  UserPlus,
  X,
} from 'lucide-react';
import {
  ASTROLOGER_CATEGORIES,
  ASTROLOGER_LANGUAGES,
  AstrologerCategory,
  AstrologerLanguage,
  AstrologerProfile,
  AstrologerReview,
  AstrologerSortBy,
  SAMPLE_ASTROLOGERS,
  ScheduledBooking,
} from '../data/astrologyData';
import { filterAndSortAstrologers } from '../utils/astrologyLogic';

interface AstrologersTabProps {
  accentColor: string;
  headingFontClass: string;
  surfaceStyle: React.CSSProperties;
  mutedSurfaceStyle: React.CSSProperties;
  favouriteIds: string[];
  followedIds: string[];
  blockedIds: string[];
  customReviews: Record<string, AstrologerReview[]>;
  onToggleFavourite: (astrologerId: string) => void;
  onToggleFollow: (astrologerId: string) => void;
  onScheduleSession: (booking: ScheduledBooking) => void;
  onReportAstrologer: (astrologer: AstrologerProfile) => void;
  onBlockAstrologer: (astrologer: AstrologerProfile) => void;
  onStartChat: (astrologer: AstrologerProfile) => void;
  onStartCall: (astrologer: AstrologerProfile) => void;
}

export function AstrologersTab({
  accentColor,
  headingFontClass,
  surfaceStyle,
  mutedSurfaceStyle,
  favouriteIds,
  followedIds,
  blockedIds,
  customReviews,
  onToggleFavourite,
  onToggleFollow,
  onScheduleSession,
  onReportAstrologer,
  onBlockAstrologer,
  onStartChat,
  onStartCall,
}: AstrologersTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AstrologerCategory>('All');
  const [selectedLanguage, setSelectedLanguage] = useState<AstrologerLanguage>('All');
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const [sortBy, setSortBy] = useState<AstrologerSortBy>('onlineFirst');
  const [profileAstro, setProfileAstro] = useState<AstrologerProfile | null>(null);

  // Schedule & Safety state inside profile modal
  const [showSchedulePicker, setShowSchedulePicker] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('2026-12-05');
  const [scheduleTime, setScheduleTime] = useState('17:00');
  const [scheduleTopic, setScheduleTopic] = useState('Birth Chart & Timing');
  const [confirmedBooking, setConfirmedBooking] = useState<ScheduledBooking | null>(null);
  const [showSafetyMenu, setShowSafetyMenu] = useState(false);
  const [safetyFeedback, setSafetyFeedback] = useState<string | null>(null);

  const visibleAstrologers = filterAndSortAstrologers(SAMPLE_ASTROLOGERS, {
    query: searchQuery,
    category: selectedCategory,
    language: selectedLanguage,
    sortBy,
    onlyFavourites,
    favouriteIds,
    blockedIds,
  });

  const openProfile = (astro: AstrologerProfile) => {
    setProfileAstro(astro);
    setShowSchedulePicker(false);
    setConfirmedBooking(null);
    setShowSafetyMenu(false);
    setSafetyFeedback(null);
  };

  const handleConfirmSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileAstro || !scheduleDate || !scheduleTime) return;
    const booking: ScheduledBooking = {
      id: `sched_${Date.now()}`,
      bookingCode: `AST-${Math.floor(1000 + Math.random() * 9000)}`,
      astrologerId: profileAstro.id,
      astrologerName: profileAstro.name,
      date: scheduleDate,
      time: scheduleTime,
      topic: scheduleTopic.trim() || 'General Guidance',
    };
    onScheduleSession(booking);
    setConfirmedBooking(booking);
    setShowSchedulePicker(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className={`${headingFontClass} text-3xl sm:text-4xl font-bold tracking-tight`}>
            Astrologers
          </h1>
          <p className="text-sm opacity-75 mt-1">
            Filter by specialty, language, or favourites, follow advisors, or schedule a slot.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-55"
              aria-hidden="true"
            />
            <label htmlFor="astro-search" className="sr-only">
              Search astrologers
            </label>
            <input
              id="astro-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, specialty, language"
              style={surfaceStyle}
              className="w-64 sm:w-72 min-h-[44px] pl-10 pr-4 rounded-xl text-sm outline-none focus-visible:ring-2"
            />
          </div>

          <div>
            <label htmlFor="astro-sort" className="sr-only">
              Sort astrologers
            </label>
            <select
              id="astro-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as AstrologerSortBy)}
              style={surfaceStyle}
              className="min-h-[44px] px-3.5 rounded-xl text-sm font-medium outline-none cursor-pointer"
            >
              <option value="onlineFirst">Online first</option>
              <option value="topRated">Top rated</option>
              <option value="priceLowToHigh">Price low to high</option>
            </select>
          </div>
        </div>
      </div>

      {safetyFeedback && (
        <div
          role="status"
          style={{ ...surfaceStyle, borderColor: accentColor }}
          className="rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-sm"
        >
          <span>{safetyFeedback}</span>
          <button
            type="button"
            onClick={() => setSafetyFeedback(null)}
            className="text-xs font-semibold cursor-pointer"
            style={{ color: accentColor }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Category, Favourites & Language Filter Controls */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
          <button
            type="button"
            onClick={() => setOnlyFavourites((v) => !v)}
            aria-pressed={onlyFavourites}
            className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            style={{
              backgroundColor: onlyFavourites ? accentColor : mutedSurfaceStyle.backgroundColor,
              color: onlyFavourites ? '#111116' : undefined,
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: onlyFavourites ? accentColor : surfaceStyle.borderColor,
            }}
          >
            <Heart className={`w-3.5 h-3.5 ${onlyFavourites ? 'fill-current' : ''}`} />
            <span>Favourites ({favouriteIds.length})</span>
          </button>

          {ASTROLOGER_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={active}
                className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: active ? accentColor : mutedSurfaceStyle.backgroundColor,
                  color: active ? '#111116' : undefined,
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: active ? accentColor : surfaceStyle.borderColor,
                }}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by language">
          {ASTROLOGER_LANGUAGES.map((lang) => {
            const active = selectedLanguage === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => setSelectedLanguage(lang)}
                aria-pressed={active}
                className="min-h-[36px] px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: active ? `${accentColor}2A` : 'transparent',
                  color: active ? accentColor : undefined,
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: active ? accentColor : surfaceStyle.borderColor,
                }}
              >
                {lang === 'All' ? 'All Languages' : lang}
              </button>
            );
          })}
        </div>
      </div>

      {visibleAstrologers.length === 0 ? (
        <div style={surfaceStyle} className="rounded-2xl p-8 text-center space-y-2">
          <p className="text-base font-medium">No astrologers match your selected filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setSelectedLanguage('All');
              setOnlyFavourites(false);
            }}
            className="text-sm font-semibold cursor-pointer"
            style={{ color: accentColor }}
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleAstrologers.map((astro) => {
            const initials = astro.name
              .split(' ')
              .slice(0, 2)
              .map((part) => part[0])
              .join('');
            const isFav = favouriteIds.includes(astro.id);

            return (
              <article
                key={astro.id}
                style={surfaceStyle}
                className="rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openProfile(astro)}
                    aria-label={`View profile for ${astro.name}`}
                    className="text-left flex-1 min-w-0 flex items-start gap-3.5 cursor-pointer group"
                  >
                    <div className="relative shrink-0">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-base transition-transform group-hover:scale-105"
                        style={{
                          ...mutedSurfaceStyle,
                          color: accentColor,
                          borderColor: `${accentColor}44`,
                        }}
                      >
                        {initials}
                      </div>
                      <span
                        aria-label={astro.isOnline ? 'Online' : 'Offline'}
                        className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-black/80"
                        style={{
                          backgroundColor: astro.isOnline ? '#22C55E' : '#94A3B8',
                        }}
                      />
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h2 className={`${headingFontClass} text-lg font-bold leading-snug group-hover:underline truncate`}>
                          {astro.name}
                        </h2>
                        {astro.isVerified && (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md"
                            style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Verified</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm opacity-85 truncate">
                        {astro.specialties.join(' · ')}
                      </p>
                      <p className="text-xs opacity-70 truncate tabular-nums">
                        {astro.languages.join(', ')} · {astro.yearsExperience} yrs exp ·{' '}
                        {astro.totalSessions.toLocaleString()} sessions
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs opacity-80 tabular-nums">
                        <span className="inline-flex items-center gap-1" style={{ color: accentColor }}>
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {astro.rating.toFixed(1)}
                        </span>
                        <span>({astro.reviews} reviews)</span>
                        <span aria-hidden="true">·</span>
                        <span>{astro.isOnline ? 'Online' : 'Offline'}</span>
                      </div>
                    </div>
                  </button>

                  <div className="flex flex-col items-end gap-1 shrink-0 tabular-nums">
                    <button
                      type="button"
                      onClick={() => onToggleFavourite(astro.id)}
                      aria-label={
                        isFav
                          ? `Remove ${astro.name} from favourites`
                          : `Add ${astro.name} to favourites`
                      }
                      aria-pressed={isFav}
                      className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${isFav ? 'fill-current text-rose-400' : 'opacity-65'}`}
                      />
                    </button>
                    <p className="text-base font-bold" style={{ color: accentColor }}>
                      ₹{astro.pricePerMinute}/min
                    </p>
                  </div>
                </div>

                <p className="text-[11px] opacity-75">
                  You will only be charged for the time you chat.
                </p>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-current/10">
                  <button
                    type="button"
                    onClick={() => onStartChat(astro)}
                    className="min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-[0.98]"
                    style={{
                      backgroundColor: accentColor,
                      color: '#111116',
                    }}
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Chat</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartCall(astro)}
                    className="min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-[0.98]"
                    style={{
                      backgroundColor: `${accentColor}1E`,
                      color: accentColor,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      borderColor: `${accentColor}48`,
                    }}
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Astrologer Profile Modal with Follow, Schedule, Report & Block */}
      {profileAstro && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="astro-profile-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
        >
          <div
            style={surfaceStyle}
            className="w-full max-w-xl max-h-[88vh] rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-5 overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-xl shrink-0"
                  style={{
                    ...mutedSurfaceStyle,
                    color: accentColor,
                    borderColor: accentColor,
                    borderWidth: '1.5px',
                  }}
                >
                  {profileAstro.name
                    .split(' ')
                    .slice(0, 2)
                    .map((s) => s[0])
                    .join('')}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 id="astro-profile-title" className={`${headingFontClass} text-2xl font-bold`}>
                      {profileAstro.name}
                    </h3>
                    {profileAstro.isVerified && (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-md"
                        style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verified</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs opacity-80 mt-0.5 tabular-nums">
                    {profileAstro.specialties.join(' · ')} · {profileAstro.yearsExperience} yrs exp ·{' '}
                    {profileAstro.totalSessions.toLocaleString()} sessions
                  </p>
                  <p className="text-xs opacity-75 mt-0.5 tabular-nums">
                    {profileAstro.languages.join(', ')} · ★ {profileAstro.rating.toFixed(1)} (
                    {profileAstro.reviews} reviews) · ₹{profileAstro.pricePerMinute}/min
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 relative">
                <button
                  type="button"
                  onClick={() => setShowSafetyMenu((v) => !v)}
                  aria-label="Safety options"
                  className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setProfileAstro(null)}
                  aria-label="Close astrologer profile"
                  className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                {showSafetyMenu && (
                  <div
                    style={surfaceStyle}
                    className="absolute right-0 top-12 w-48 rounded-2xl p-2 shadow-2xl z-20 space-y-1"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onReportAstrologer(profileAstro);
                        setShowSafetyMenu(false);
                        setSafetyFeedback(`Reported ${profileAstro.name} for moderation review.`);
                      }}
                      className="w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center gap-2 hover:bg-current/10 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5 text-amber-400" />
                      <span>Report Astrologer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const target = profileAstro;
                        onBlockAstrologer(target);
                        setShowSafetyMenu(false);
                        setProfileAstro(null);
                        setSafetyFeedback(`Blocked ${target.name}.`);
                      }}
                      className="w-full min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center gap-2 text-rose-400 hover:bg-current/10 cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Block Astrologer</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {safetyFeedback && (
              <p role="status" className="text-xs font-semibold text-emerald-400">
                {safetyFeedback}
              </p>
            )}

            {/* Follow & Schedule Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onToggleFollow(profileAstro.id)}
                aria-pressed={followedIds.includes(profileAstro.id)}
                className="min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: followedIds.includes(profileAstro.id)
                    ? `${accentColor}26`
                    : mutedSurfaceStyle.backgroundColor,
                  color: followedIds.includes(profileAstro.id) ? accentColor : undefined,
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: followedIds.includes(profileAstro.id)
                    ? accentColor
                    : surfaceStyle.borderColor,
                }}
              >
                <UserPlus className="w-4 h-4" />
                <span>{followedIds.includes(profileAstro.id) ? 'Following' : 'Follow'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSchedulePicker((v) => !v);
                  setConfirmedBooking(null);
                }}
                className="min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: `${accentColor}1E`,
                  color: accentColor,
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: `${accentColor}48`,
                }}
              >
                <CalendarClock className="w-4 h-4" />
                <span>Schedule</span>
              </button>
            </div>

            {/* Inline Date & Time Picker */}
            {showSchedulePicker && (
              <form
                onSubmit={handleConfirmSchedule}
                style={mutedSurfaceStyle}
                className="rounded-2xl p-4 space-y-3"
              >
                <p className="text-xs font-bold" style={{ color: accentColor }}>
                  Choose Date &amp; Time
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sched-date" className="block text-[11px] opacity-75 mb-1">
                      Session Date
                    </label>
                    <input
                      id="sched-date"
                      type="date"
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      style={surfaceStyle}
                      className="w-full min-h-[40px] px-3 rounded-xl text-xs outline-none tabular-nums"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="sched-time" className="block text-[11px] opacity-75 mb-1">
                      Session Time
                    </label>
                    <input
                      id="sched-time"
                      type="time"
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      style={surfaceStyle}
                      className="w-full min-h-[40px] px-3 rounded-xl text-xs outline-none tabular-nums"
                      required
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={scheduleTopic}
                  onChange={(e) => setScheduleTopic(e.target.value)}
                  placeholder="Consultation topic"
                  style={surfaceStyle}
                  className="w-full min-h-[40px] px-3 rounded-xl text-xs outline-none"
                />
                <button
                  type="submit"
                  className="w-full min-h-[42px] rounded-xl text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: accentColor, color: '#111116' }}
                >
                  Confirm Booking
                </button>
              </form>
            )}

            {/* Schedule Confirmation Card with Booking ID */}
            {confirmedBooking && (
              <div
                role="status"
                style={{ ...mutedSurfaceStyle, borderColor: '#22C55E88', borderWidth: '1.5px', borderStyle: 'solid' }}
                className="rounded-2xl p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Session Confirmed · Booking ID: {confirmedBooking.bookingCode}</span>
                </div>
                <p className="text-xs opacity-85 tabular-nums">
                  {confirmedBooking.date} at {confirmedBooking.time} · {confirmedBooking.topic}. Added
                  to your Home schedule.
                </p>
              </div>
            )}

            <div
              style={mutedSurfaceStyle}
              className="rounded-2xl p-3.5 text-xs space-y-1 opacity-90"
            >
              <p className="font-semibold" style={{ color: accentColor }}>
                ₹{profileAstro.pricePerMinute}/min · You will only be charged for the time you chat.
              </p>
              <p className="opacity-80">
                Astrologers are independent. Ask the Stars does not guarantee outcomes.
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-sm font-semibold" style={{ color: accentColor }}>
                About
              </h4>
              <p className="text-sm leading-relaxed opacity-90">{profileAstro.about}</p>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold" style={{ color: accentColor }}>
                Recent reviews
              </h4>
              <div className="space-y-2.5">
                {[...(customReviews[profileAstro.id] ?? []), ...profileAstro.reviewList].map(
                  (rev, idx) => (
                    <div
                      key={idx}
                      style={mutedSurfaceStyle}
                      className="rounded-2xl p-4 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">{rev.reviewerName}</span>
                        <span className="opacity-75 tabular-nums">
                          ★ {rev.rating}/5 · {rev.dateLabel}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm opacity-85">{rev.comment}</p>
                    </div>
                  ),
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const target = profileAstro;
                setProfileAstro(null);
                onStartChat(target);
              }}
              className="w-full min-h-[48px] rounded-xl font-semibold text-sm cursor-pointer shrink-0"
              style={{
                backgroundColor: accentColor,
                color: '#111116',
              }}
            >
              Chat now · ₹{profileAstro.pricePerMinute}/min
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
