import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, Code2, Grid, Sparkles, User, Users, Wallet, X } from 'lucide-react';
import {
  AppTabId,
  AstrologerProfile,
  BirthProfile,
  LegalDocument,
  RechargePack,
  RefundStatus,
  ScheduledBooking,
  THEME_PRESETS,
  UI_TRANSLATIONS,
} from './data/astrologyData';
import {
  appendAstrologerReview,
  applySessionProblemReport,
  AppSessionData,
  AppSettings,
  applyThemePreset,
  buildUserDataExportText,
  calculateDiscountedPackPrice,
  calculateRechargeTotal,
  getConsultationStartCheck,
  parseStoredSession,
  parseStoredSettings,
  SESSION_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
} from './utils/astrologyLogic';
import { analyticsService } from './services/analyticsService';
import { CelestialCanvas } from './components/CelestialCanvas';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomeTab } from './components/HomeTab';
import { AstrologersTab } from './components/AstrologersTab';
import { KundliTab } from './components/KundliTab';
import { WalletTab } from './components/WalletTab';
import { ProfileSettingsTab } from './components/ProfileSettingsTab';
import { ChatSessionModal } from './components/ChatSessionModal';
import { NotificationsModal } from './components/NotificationsModal';
import {
  SupportAndLegalModals,
  SupportLegalModalType,
} from './components/SupportAndLegalModals';
import { FlutterCodeModal } from './components/FlutterCodeModal';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => {
    if (typeof window === 'undefined') return parseStoredSettings(null);
    return parseStoredSettings(window.localStorage.getItem(SETTINGS_STORAGE_KEY));
  });

  const [session, setSession] = useState<AppSessionData>(() => {
    if (typeof window === 'undefined') return parseStoredSession(null);
    return parseStoredSession(window.localStorage.getItem(SESSION_STORAGE_KEY));
  });

  const [hasEntered, setHasEntered] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });

  const [activeTab, setActiveTab] = useState<AppTabId>('home');
  const [activeChatAstrologer, setActiveChatAstrologer] =
    useState<AstrologerProfile | null>(null);
  const [pendingConsultation, setPendingConsultation] = useState<{
    astrologer: AstrologerProfile;
    channel: 'Chat' | 'Call';
  } | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [supportLegalModal, setSupportLegalModal] = useState<{
    type: SupportLegalModalType;
    legalId?: LegalDocument['id'];
  } | null>(null);
  const [showFlutterModal, setShowFlutterModal] = useState(false);

  useEffect(() => {
    analyticsService.logAppOpen();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.isDarkMode);
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors in restricted frames
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors in restricted frames
    }
  }, [session]);

  const preset = THEME_PRESETS[settings.themePreset];
  const palette = settings.isDarkMode ? preset.dark : preset.light;
  const labels = UI_TRANSLATIONS[session.appLanguage];

  const navItems: ReadonlyArray<{ id: AppTabId; label: string; icon: typeof Sparkles }> = useMemo(
    () => [
      { id: 'home', label: labels.navHome, icon: Sparkles },
      { id: 'astrologers', label: labels.navAstrologers, icon: Users },
      { id: 'kundli', label: labels.navKundli, icon: Grid },
      { id: 'wallet', label: labels.navWallet, icon: Wallet },
      { id: 'profile', label: labels.navProfile, icon: User },
    ],
    [labels],
  );

  const unreadCount = useMemo(
    () => session.notifications.filter((n) => n.unread).length,
    [session.notifications],
  );

  const { headingFontClass, bodyFontClass } = useMemo(() => {
    switch (settings.fontStyle) {
      case 'classic':
        return { headingFontClass: 'font-heading-classic', bodyFontClass: 'font-body-classic' };
      case 'elegant':
        return { headingFontClass: 'font-heading-elegant', bodyFontClass: 'font-body-elegant' };
      default:
        return { headingFontClass: 'font-heading-modern', bodyFontClass: 'font-body-modern' };
    }
  }, [settings.fontStyle]);

  const surfaceStyle: React.CSSProperties = {
    backgroundColor: palette.surface,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: palette.border,
  };

  const mutedSurfaceStyle: React.CSSProperties = {
    backgroundColor: palette.surfaceMuted,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: palette.border,
  };

  const handleRecharge = useCallback(
    (pack: RechargePack, couponApplied: { code: string; discountPercent: number } | null) => {
      if (session.isUnder18) return;
      const totalCredit = calculateRechargeTotal(pack);
      const paidInr = couponApplied
        ? calculateDiscountedPackPrice(pack.amountInr, couponApplied.discountPercent)
        : pack.amountInr;
      const couponTag = couponApplied ? ` · Coupon ${couponApplied.code} (paid ₹${paidInr})` : '';
      const bonusNote = pack.bonusInr > 0 ? ` (+₹${pack.bonusInr} bonus)` : '';
      analyticsService.logFirstRecharge(pack.amountInr);
      setSession((prev) => ({
        ...prev,
        walletBalanceInr: prev.walletBalanceInr + totalCredit,
        hasUsedFirstRechargeCoupon:
          prev.hasUsedFirstRechargeCoupon || couponApplied?.code === 'FIRST50',
        transactions: [
          {
            id: `tx_${Date.now()}`,
            title: `Wallet Recharge ₹${pack.amountInr}`,
            subtitle: `${pack.badgeLabel ?? 'Instant top-up'}${bonusNote}${couponTag}`,
            amountInr: totalCredit,
            isCredit: true,
            timestampLabel: 'Just now',
          },
          ...prev.transactions,
        ],
      }));
    },
    [session.isUnder18],
  );

  const handleDeductBalance = useCallback((nextBalanceInr: number) => {
    setSession((prev) => ({
      ...prev,
      walletBalanceInr: nextBalanceInr,
    }));
  }, []);

  const handleCompleteChat = useCallback(
    (summary: {
      astrologer: AstrologerProfile;
      durationSeconds: number;
      amountDeductedInr: number;
      ratingGiven: number;
      ratingComment?: string;
      refundStatus: RefundStatus;
      problemReason?: string;
      problemDetails?: string;
    }) => {
      const mins = Math.max(1, Math.ceil(summary.durationSeconds / 60));
      const consultationId = `hist_${Date.now()}`;
      analyticsService.logChatEnded(
        summary.astrologer.id,
        summary.durationSeconds,
        summary.amountDeductedInr,
      );
      analyticsService.logRatingSubmitted(summary.astrologer.id, summary.ratingGiven);
      if (summary.problemReason) {
        analyticsService.logRefundRequested(consultationId, summary.problemReason);
      }

      setSession((prev) => ({
        ...prev,
        transactions:
          summary.amountDeductedInr > 0
            ? [
                {
                  id: `tx_${Date.now()}`,
                  title: `Chat with ${summary.astrologer.name}`,
                  subtitle: `${mins} min consultation`,
                  amountInr: summary.amountDeductedInr,
                  isCredit: false,
                  timestampLabel: 'Just now',
                },
                ...prev.transactions,
              ]
            : prev.transactions,
        consultations: [
          {
            id: consultationId,
            astrologerId: summary.astrologer.id,
            astrologerName: summary.astrologer.name,
            channel: 'Chat',
            durationSeconds: summary.durationSeconds,
            amountDeductedInr: summary.amountDeductedInr,
            ratingGiven: summary.ratingGiven,
            ratingComment: summary.ratingComment,
            refundStatus: summary.refundStatus,
            problemReason: summary.problemReason,
            problemDetails: summary.problemDetails,
            dateLabel: 'Just now',
          },
          ...prev.consultations,
        ],
        customAstrologerReviews: appendAstrologerReview(
          prev.customAstrologerReviews,
          summary.astrologer.id,
          prev.userName,
          summary.ratingGiven,
          summary.ratingComment ?? '',
        ),
      }));
      setActiveChatAstrologer(null);
    },
    [],
  );

  const handleStartCall = useCallback(
    (astrologer: AstrologerProfile) => {
      if (session.isUnder18 || session.walletBalanceInr < astrologer.pricePerMinute) {
        setActiveTab('wallet');
        return;
      }
      analyticsService.logChatStarted(astrologer.id, astrologer.pricePerMinute);
      setSession((prev) => {
        const deducted = Math.min(prev.walletBalanceInr, astrologer.pricePerMinute);
        return {
          ...prev,
          walletBalanceInr: prev.walletBalanceInr - deducted,
          transactions: [
            {
              id: `tx_${Date.now()}`,
              title: `Call with ${astrologer.name}`,
              subtitle: '1 min consultation',
              amountInr: deducted,
              isCredit: false,
              timestampLabel: 'Just now',
            },
            ...prev.transactions,
          ],
          consultations: [
            {
              id: `hist_${Date.now()}`,
              astrologerId: astrologer.id,
              astrologerName: astrologer.name,
              channel: 'Call',
              durationSeconds: 60,
              amountDeductedInr: deducted,
              refundStatus: 'Not required',
              dateLabel: 'Just now',
            },
            ...prev.consultations,
          ],
        };
      });
    },
    [session.isUnder18, session.walletBalanceInr],
  );

  const handleRequestConsultation = useCallback(
    (astrologer: AstrologerProfile, channel: 'Chat' | 'Call') => {
      setPendingConsultation({ astrologer, channel });
    },
    [],
  );

  const handleReportMessage = useCallback((messageId: string) => {
    setSession((prev) => ({
      ...prev,
      reportedMessageIds: prev.reportedMessageIds.includes(messageId)
        ? prev.reportedMessageIds
        : [...prev.reportedMessageIds, messageId],
    }));
  }, []);

  const handleReportSessionProblem = useCallback(
    (consultationId: string, reason: string, details: string) => {
      analyticsService.logRefundRequested(consultationId, reason);
      setSession((prev) => ({
        ...prev,
        consultations: applySessionProblemReport(
          prev.consultations,
          consultationId,
          reason,
          details,
        ),
      }));
    },
    [],
  );

  const handleDownloadMyData = useCallback(() => {
    const content = buildUserDataExportText(session);
    try {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ask-the-stars-my-data.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Ignore file download errors in restricted preview frames
    }
  }, [session]);

  const handleToggleFavourite = useCallback((astroId: string) => {
    setSession((prev) => ({
      ...prev,
      favouriteIds: prev.favouriteIds.includes(astroId)
        ? prev.favouriteIds.filter((id) => id !== astroId)
        : [...prev.favouriteIds, astroId],
    }));
  }, []);

  const handleToggleFollow = useCallback((astroId: string) => {
    setSession((prev) => ({
      ...prev,
      followedIds: prev.followedIds.includes(astroId)
        ? prev.followedIds.filter((id) => id !== astroId)
        : [...prev.followedIds, astroId],
    }));
  }, []);

  const handleScheduleSession = useCallback((booking: ScheduledBooking) => {
    setSession((prev) => ({
      ...prev,
      scheduledBookings: [booking, ...prev.scheduledBookings],
    }));
  }, []);

  const handleReportAstrologer = useCallback((astro: AstrologerProfile) => {
    setSession((prev) => ({
      ...prev,
      reportedAstrologerIds: prev.reportedAstrologerIds.includes(astro.id)
        ? prev.reportedAstrologerIds
        : [...prev.reportedAstrologerIds, astro.id],
    }));
  }, []);

  const handleBlockAstrologer = useCallback((astro: AstrologerProfile) => {
    setSession((prev) => ({
      ...prev,
      blockedAstrologerIds: prev.blockedAstrologerIds.includes(astro.id)
        ? prev.blockedAstrologerIds
        : [...prev.blockedAstrologerIds, astro.id],
      followedIds: prev.followedIds.filter((id) => id !== astro.id),
      favouriteIds: prev.favouriteIds.filter((id) => id !== astro.id),
    }));
  }, []);

  const handleSelectBirthProfile = useCallback((profile: BirthProfile) => {
    setSession((prev) => ({
      ...prev,
      activeBirthProfileId: profile.id,
      savedKundli: {
        name: profile.name,
        birthDate: profile.birthDate,
        birthTime: profile.birthTime,
        birthPlace: profile.birthPlace,
      },
    }));
  }, []);

  const handleAddBirthProfile = useCallback((profile: BirthProfile) => {
    setSession((prev) => ({
      ...prev,
      birthProfiles: [...prev.birthProfiles, profile],
      activeBirthProfileId: profile.id,
      savedKundli: {
        name: profile.name,
        birthDate: profile.birthDate,
        birthTime: profile.birthTime,
        birthPlace: profile.birthPlace,
      },
    }));
  }, []);

  return (
    <div
      data-theme={settings.themePreset}
      data-mode={settings.isDarkMode ? 'dark' : 'light'}
      className={`${bodyFontClass} min-h-screen relative transition-colors duration-300`}
      style={{
        background: `linear-gradient(135deg, ${palette.bgStart} 0%, ${palette.bgMid} 52%, ${palette.bgEnd} 100%)`,
        color: palette.textPrimary,
      }}
    >
      <CelestialCanvas
        particleStyle={preset.particleStyle}
        accentColor={settings.accentColor}
        isDarkMode={settings.isDarkMode}
      />

      {!hasEntered ? (
        <WelcomeScreen
          accentColor={settings.accentColor}
          isDarkMode={settings.isDarkMode}
          headingFontClass={headingFontClass}
          initialInterests={session.guidanceInterests}
          initialPhone={session.userPhone}
          initialName={session.userName}
          initialAvatarId={session.avatarId}
          onCompleteOnboarding={({ interests, phone, name, avatarId, isUnder18 }) => {
            analyticsService.logSignupCompleted(!isUnder18);
            setSession((prev) => ({
              ...prev,
              guidanceInterests: interests,
              userPhone: phone,
              userName: name,
              avatarId,
              isUnder18,
              onboardingCompleted: true,
            }));
            setHasEntered(true);
          }}
        />
      ) : (
        <div className="relative z-10 min-h-screen flex flex-col">
          {/* Desktop / Tablet Top Bar (Single-Row 3-Zone Contract) */}
          <header
            style={{
              backgroundColor: palette.surface,
              borderBottom: `1px solid ${palette.border}`,
            }}
            className="sticky top-0 z-30 backdrop-blur-md"
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className={`${headingFontClass} text-xl font-bold whitespace-nowrap shrink-0 cursor-pointer`}
              >
                Ask the Stars
              </button>

              <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
                {navItems.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className="min-h-[40px] px-1 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                      style={{
                        color: active ? settings.accentColor : palette.textMuted,
                        borderBottom: active
                          ? `2px solid ${settings.accentColor}`
                          : '2px solid transparent',
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowNotifications(true)}
                  aria-label="Open notifications"
                  className="relative min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
                  style={mutedSurfaceStyle}
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums"
                      style={{ backgroundColor: settings.accentColor, color: '#111116' }}
                    >
                      {unreadCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowFlutterModal(true)}
                  className="min-h-[40px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: `${settings.accentColor}22`,
                    color: settings.accentColor,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: `${settings.accentColor}48`,
                  }}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Flutter Code</span>
                </button>
              </div>
            </div>
          </header>

          {/* Main Tab Content */}
          <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
            {activeTab === 'home' && (
              <HomeTab
                accentColor={settings.accentColor}
                headingFontClass={headingFontClass}
                surfaceStyle={surfaceStyle}
                mutedSurfaceStyle={mutedSurfaceStyle}
                appLanguage={session.appLanguage}
                offerDismissed={session.offerDismissed}
                guidanceInterests={session.guidanceInterests}
                followedIds={session.followedIds}
                blockedIds={session.blockedAstrologerIds}
                scheduledBookings={session.scheduledBookings}
                onDismissOffer={() =>
                  setSession((prev) => ({ ...prev, offerDismissed: true }))
                }
                onExploreAstrologers={() => setActiveTab('astrologers')}
                onStartChat={(astro) => handleRequestConsultation(astro, 'Chat')}
              />
            )}

            {activeTab === 'astrologers' && (
              <AstrologersTab
                accentColor={settings.accentColor}
                headingFontClass={headingFontClass}
                surfaceStyle={surfaceStyle}
                mutedSurfaceStyle={mutedSurfaceStyle}
                favouriteIds={session.favouriteIds}
                followedIds={session.followedIds}
                blockedIds={session.blockedAstrologerIds}
                customReviews={session.customAstrologerReviews}
                onToggleFavourite={handleToggleFavourite}
                onToggleFollow={handleToggleFollow}
                onScheduleSession={handleScheduleSession}
                onReportAstrologer={handleReportAstrologer}
                onBlockAstrologer={handleBlockAstrologer}
                onStartChat={(astro) => handleRequestConsultation(astro, 'Chat')}
                onStartCall={(astro) => handleRequestConsultation(astro, 'Call')}
              />
            )}

            {activeTab === 'kundli' && (
              <KundliTab
                accentColor={settings.accentColor}
                headingFontClass={headingFontClass}
                surfaceStyle={surfaceStyle}
                mutedSurfaceStyle={mutedSurfaceStyle}
                savedKundli={session.savedKundli}
                birthProfiles={session.birthProfiles}
                activeProfileId={session.activeBirthProfileId}
                birthConsentAccepted={session.birthConsentAccepted}
                onAcceptBirthConsent={() =>
                  setSession((prev) => ({ ...prev, birthConsentAccepted: true }))
                }
                onSelectBirthProfile={handleSelectBirthProfile}
                onAddBirthProfile={handleAddBirthProfile}
                onSaveKundli={(savedKundli) =>
                  setSession((prev) => ({ ...prev, savedKundli }))
                }
              />
            )}

            {activeTab === 'wallet' && (
              <WalletTab
                balanceInr={session.walletBalanceInr}
                transactions={session.transactions}
                accentColor={settings.accentColor}
                headingFontClass={headingFontClass}
                surfaceStyle={surfaceStyle}
                mutedSurfaceStyle={mutedSurfaceStyle}
                monthlyPlusSubscribed={session.monthlyPlusSubscribed}
                hasUsedFirstRechargeCoupon={session.hasUsedFirstRechargeCoupon}
                referralMinutesEarned={session.referralMinutesEarned}
                userName={session.userName}
                isUnder18={session.isUnder18}
                onRecharge={handleRecharge}
                onToggleMonthlyPlus={() =>
                  setSession((prev) => ({
                    ...prev,
                    monthlyPlusSubscribed: !prev.monthlyPlusSubscribed,
                  }))
                }
                onShareReferral={() =>
                  setSession((prev) => ({
                    ...prev,
                    referralMinutesEarned: prev.referralMinutesEarned + 2,
                  }))
                }
                onGiftConsultation={(pack, recipientPhone) =>
                  setSession((prev) => ({
                    ...prev,
                    transactions: [
                      {
                        id: `tx_${Date.now()}`,
                        title: `Gift Consultation ₹${pack.amountInr}`,
                        subtitle: `Sent to ${recipientPhone} (mock)`,
                        amountInr: pack.amountInr,
                        isCredit: false,
                        timestampLabel: 'Just now',
                      },
                      ...prev.transactions,
                    ],
                  }))
                }
              />
            )}

            {activeTab === 'profile' && (
              <ProfileSettingsTab
                settings={settings}
                userName={session.userName}
                userEmail={session.userEmail}
                userPhone={session.userPhone}
                avatarId={session.avatarId}
                appLanguage={session.appLanguage}
                walletBalanceInr={session.walletBalanceInr}
                consultations={session.consultations}
                unreadNotificationsCount={unreadCount}
                accountDeletionRequested={session.accountDeletionRequested}
                headingFontClass={headingFontClass}
                surfaceStyle={surfaceStyle}
                mutedSurfaceStyle={mutedSurfaceStyle}
                onSelectTheme={(presetId) => setSettings(applyThemePreset(presetId))}
                onToggleDarkMode={(isDark) =>
                  setSettings((prev) => ({ ...prev, isDarkMode: isDark }))
                }
                onChangeAccentColor={(hex) =>
                  setSettings((prev) => ({ ...prev, accentColor: hex }))
                }
                onChangeFontStyle={(fontStyle) =>
                  setSettings((prev) => ({ ...prev, fontStyle }))
                }
                onUpdateProfile={({ name, email, avatarId }) =>
                  setSession((prev) => ({
                    ...prev,
                    userName: name,
                    userEmail: email,
                    avatarId,
                  }))
                }
                onChangeLanguage={(appLanguage) =>
                  setSession((prev) => ({ ...prev, appLanguage }))
                }
                onOpenNotifications={() => setShowNotifications(true)}
                onOpenSupportLegal={(type, legalId) =>
                  setSupportLegalModal({ type, legalId })
                }
                onLogout={() => {
                  setHasEntered(false);
                  setActiveTab('home');
                }}
                onOpenFlutterModal={() => setShowFlutterModal(true)}
              />
            )}
          </main>

          {/* Mobile Bottom Navigation Bar */}
          <nav
            aria-label="Mobile bottom navigation"
            style={{
              backgroundColor: palette.surface,
              borderTop: `1px solid ${palette.border}`,
            }}
            className="md:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-md grid grid-cols-5 h-16"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className="flex flex-col items-center justify-center gap-1 min-h-[44px] cursor-pointer"
                  style={{
                    color: active ? settings.accentColor : palette.textMuted,
                  }}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium leading-none">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {pendingConsultation && (() => {
        const check = getConsultationStartCheck({
          isUnder18: session.isUnder18,
          walletBalanceInr: session.walletBalanceInr,
          pricePerMinute: pendingConsultation.astrologer.pricePerMinute,
        });
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="consult-confirm-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <div style={surfaceStyle} className="w-full max-w-md rounded-3xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="consult-confirm-title" className={`${headingFontClass} text-xl font-bold`}>
                    {check.blockedByAge
                      ? '18+ Required for Paid Sessions'
                      : `Confirm ${pendingConsultation.channel} Session`}
                  </h2>
                  <p className="text-xs opacity-75 mt-1">
                    Astrologer: {pendingConsultation.astrologer.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingConsultation(null)}
                  aria-label="Close confirmation dialog"
                  className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {check.blockedByAge ? (
                <p role="alert" className="text-sm text-amber-200 leading-relaxed">
                  You must be 18 or older to book paid sessions. You can still use free Horoscope,
                  Panchang, Articles, and Kundli tools.
                </p>
              ) : (
                <div style={mutedSurfaceStyle} className="rounded-2xl p-4 space-y-1.5 text-sm tabular-nums">
                  <p>
                    <span className="opacity-70">Astrologer:</span>{' '}
                    <strong>{pendingConsultation.astrologer.name}</strong>
                  </p>
                  <p>
                    <span className="opacity-70">Price per minute:</span>{' '}
                    <strong style={{ color: settings.accentColor }}>
                      ₹{pendingConsultation.astrologer.pricePerMinute}/min
                    </strong>
                  </p>
                  <p>
                    <span className="opacity-70">Minimum balance needed:</span>{' '}
                    <strong>₹{check.minBalanceNeededInr}</strong>
                  </p>
                  <p>
                    <span className="opacity-70">Your balance:</span>{' '}
                    <strong>₹{session.walletBalanceInr}</strong>
                  </p>
                  <p className="text-xs opacity-75 pt-1">
                    You will only be charged for the time you chat.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingConsultation(null)}
                  className="min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>
                {check.blockedByAge ? (
                  <button
                    type="button"
                    onClick={() => setPendingConsultation(null)}
                    className="min-h-[42px] px-5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
                    style={{ backgroundColor: settings.accentColor, color: '#111116' }}
                  >
                    OK
                  </button>
                ) : !check.hasEnoughBalance ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPendingConsultation(null);
                      setActiveTab('wallet');
                    }}
                    className="min-h-[42px] px-5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
                    style={{ backgroundColor: settings.accentColor, color: '#111116' }}
                  >
                    Go to Wallet
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const target = pendingConsultation;
                      setPendingConsultation(null);
                      if (target.channel === 'Chat') {
                        analyticsService.logChatStarted(
                          target.astrologer.id,
                          target.astrologer.pricePerMinute,
                        );
                        setActiveChatAstrologer(target.astrologer);
                      } else {
                        handleStartCall(target.astrologer);
                      }
                    }}
                    className="min-h-[42px] px-5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
                    style={{ backgroundColor: settings.accentColor, color: '#111116' }}
                  >
                    {pendingConsultation.channel === 'Chat' ? 'Start chat' : 'Start call'}
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {activeChatAstrologer && (
        <ChatSessionModal
          astrologer={activeChatAstrologer}
          walletBalanceInr={session.walletBalanceInr}
          reportedMessageIds={session.reportedMessageIds}
          accentColor={settings.accentColor}
          headingFontClass={headingFontClass}
          surfaceStyle={surfaceStyle}
          mutedSurfaceStyle={mutedSurfaceStyle}
          onDeductBalance={handleDeductBalance}
          onReportMessage={handleReportMessage}
          onCompleteSession={handleCompleteChat}
          onReportAstrologer={handleReportAstrologer}
          onBlockAstrologer={handleBlockAstrologer}
          onOpenWallet={() => {
            setActiveChatAstrologer(null);
            setActiveTab('wallet');
          }}
          onCloseWithoutSaving={() => setActiveChatAstrologer(null)}
        />
      )}

      {showNotifications && (
        <NotificationsModal
          accentColor={settings.accentColor}
          headingFontClass={headingFontClass}
          surfaceStyle={surfaceStyle}
          mutedSurfaceStyle={mutedSurfaceStyle}
          notifications={session.notifications}
          prefs={session.notificationPrefs}
          onUpdatePrefs={(notificationPrefs) =>
            setSession((prev) => ({ ...prev, notificationPrefs }))
          }
          onMarkAllRead={() =>
            setSession((prev) => ({
              ...prev,
              notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
            }))
          }
          onClose={() => setShowNotifications(false)}
        />
      )}

      {supportLegalModal && (
        <SupportAndLegalModals
          modalType={supportLegalModal.type}
          initialLegalId={supportLegalModal.legalId}
          accentColor={settings.accentColor}
          headingFontClass={headingFontClass}
          surfaceStyle={surfaceStyle}
          mutedSurfaceStyle={mutedSurfaceStyle}
          consultations={session.consultations}
          userName={session.userName}
          userEmail={session.userEmail}
          userPhone={session.userPhone}
          isUnder18={session.isUnder18}
          accountDeletionRequested={session.accountDeletionRequested}
          onReportSessionProblem={handleReportSessionProblem}
          onDownloadMyData={handleDownloadMyData}
          onRequestAccountDeletion={() =>
            setSession((prev) => ({ ...prev, accountDeletionRequested: true }))
          }
          onClose={() => setSupportLegalModal(null)}
        />
      )}

      {showFlutterModal && (
        <FlutterCodeModal
          accentColor={settings.accentColor}
          surfaceStyle={surfaceStyle}
          onClose={() => setShowFlutterModal(false)}
        />
      )}
    </div>
  );
}
