import { useState } from 'react';
import {
  Bell,
  Camera,
  Code2,
  Edit3,
  FileText,
  Globe,
  HelpCircle,
  History,
  LogOut,
  Moon,
  Shield,
  Star,
  Sun,
  X,
} from 'lucide-react';
import {
  ACCENT_PALETTE,
  AppLanguage,
  ConsultationRecord,
  FontStyleId,
  LEGAL_DOCUMENTS,
  LegalDocument,
  PROFILE_AVATAR_PRESETS,
  THEME_PRESETS,
  ThemePresetId,
  UI_TRANSLATIONS,
} from '../data/astrologyData';
import { AppSettings } from '../utils/astrologyLogic';
import { SupportLegalModalType } from './SupportAndLegalModals';
import { ZodiacGlyph } from './ZodiacGlyph';

interface ProfileSettingsTabProps {
  settings: AppSettings;
  userName: string;
  userEmail: string;
  userPhone: string;
  avatarId: string;
  appLanguage: AppLanguage;
  walletBalanceInr: number;
  consultations: ReadonlyArray<ConsultationRecord>;
  unreadNotificationsCount: number;
  accountDeletionRequested: boolean;
  headingFontClass: string;
  surfaceStyle: React.CSSProperties;
  mutedSurfaceStyle: React.CSSProperties;
  onSelectTheme: (preset: ThemePresetId) => void;
  onToggleDarkMode: (isDark: boolean) => void;
  onChangeAccentColor: (hex: string) => void;
  onChangeFontStyle: (font: FontStyleId) => void;
  onUpdateProfile: (details: { name: string; email: string; avatarId: string }) => void;
  onChangeLanguage: (language: AppLanguage) => void;
  onOpenNotifications: () => void;
  onOpenSupportLegal: (modal: SupportLegalModalType, legalId?: LegalDocument['id']) => void;
  onLogout: () => void;
  onOpenFlutterModal: () => void;
}

const FONT_OPTIONS: ReadonlyArray<{ id: FontStyleId; label: string; sample: string }> = [
  { id: 'modern', label: 'Modern', sample: 'Clean geometric sans-serif' },
  { id: 'classic', label: 'Classic', sample: 'Editorial serif headings' },
  { id: 'elegant', label: 'Elegant', sample: 'Calligraphic script headings' },
];

export function ProfileSettingsTab({
  settings,
  userName,
  userEmail,
  userPhone,
  avatarId,
  appLanguage,
  walletBalanceInr,
  consultations,
  unreadNotificationsCount,
  accountDeletionRequested,
  headingFontClass,
  surfaceStyle,
  mutedSurfaceStyle,
  onSelectTheme,
  onToggleDarkMode,
  onChangeAccentColor,
  onChangeFontStyle,
  onUpdateProfile,
  onChangeLanguage,
  onOpenNotifications,
  onOpenSupportLegal,
  onLogout,
  onOpenFlutterModal,
}: ProfileSettingsTabProps) {
  const accent = settings.accentColor;
  const labels = UI_TRANSLATIONS[appLanguage];
  const [activeDrawer, setActiveDrawer] = useState<'edit' | 'ratings' | null>(null);
  const [draftName, setDraftName] = useState(userName);
  const [draftEmail, setDraftEmail] = useState(userEmail);
  const [draftAvatarId, setDraftAvatarId] = useState(avatarId);

  const ratedSessions = consultations.filter((c) => typeof c.ratingGiven === 'number');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    onUpdateProfile({
      name: draftName.trim(),
      email: draftEmail.trim(),
      avatarId: draftAvatarId,
    });
    setActiveDrawer(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className={`${headingFontClass} text-3xl sm:text-4xl font-bold tracking-tight`}>
            {labels.profileTitle}
          </h1>
          <p className="text-sm opacity-75 mt-1">{labels.profileSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={onOpenFlutterModal}
          className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          style={{
            backgroundColor: `${accent}22`,
            color: accent,
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: `${accent}48`,
          }}
        >
          <Code2 className="w-4 h-4" />
          <span>View Flutter Code &amp; Setup</span>
        </button>
      </div>

      {/* User Summary with Profile Photo Placeholder */}
      <section
        style={surfaceStyle}
        className="rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
      >
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              setDraftName(userName);
              setDraftEmail(userEmail);
              setDraftAvatarId(avatarId);
              setActiveDrawer('edit');
            }}
            aria-label="Change profile avatar"
            className="relative w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer"
            style={{
              ...mutedSurfaceStyle,
              color: accent,
              borderColor: accent,
              borderWidth: '1.5px',
            }}
          >
            <ZodiacGlyph signId={avatarId || 'leo'} className="w-8 h-8" />
            <span
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center"
              style={{ backgroundColor: accent, color: '#111116' }}
            >
              <Camera className="w-3.5 h-3.5" />
            </span>
          </button>
          <div>
            <h2 className={`${headingFontClass} text-2xl font-bold`}>{userName}</h2>
            <p className="text-sm opacity-75">
              {userPhone} · {userEmail} · {appLanguage}
            </p>
            {accountDeletionRequested && (
              <p className="text-xs font-semibold text-rose-400 mt-0.5">
                Account deletion requested
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm tabular-nums">
          <div>
            <p className="text-xs opacity-65">Consultations</p>
            <p className="font-bold text-lg">{consultations.length}</p>
          </div>
          <div>
            <p className="text-xs opacity-65">Wallet Balance</p>
            <p className="font-bold text-lg" style={{ color: accent }}>
              ₹{walletBalanceInr}
            </p>
          </div>
        </div>
      </section>

      {/* Account Actions Grid */}
      <section aria-label="Account actions" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => {
            setDraftName(userName);
            setDraftEmail(userEmail);
            setDraftAvatarId(avatarId);
            setActiveDrawer('edit');
          }}
          style={surfaceStyle}
          className="rounded-2xl p-4 text-left flex items-center gap-3.5 cursor-pointer hover:brightness-105 transition-all"
        >
          <Edit3 className="w-5 h-5 shrink-0" style={{ color: accent }} />
          <div>
            <p className="text-sm font-bold">Edit Details</p>
            <p className="text-xs opacity-70">Photo crest, name &amp; email</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          style={surfaceStyle}
          className="rounded-2xl p-4 text-left flex items-center gap-3.5 cursor-pointer hover:brightness-105 transition-all"
        >
          <Bell className="w-5 h-5 shrink-0" style={{ color: accent }} />
          <div>
            <p className="text-sm font-bold">{labels.notificationsLabel}</p>
            <p className="text-xs opacity-70 tabular-nums">
              {unreadNotificationsCount} unread alerts &amp; time picker
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenSupportLegal('history')}
          style={surfaceStyle}
          className="rounded-2xl p-4 text-left flex items-center gap-3.5 cursor-pointer hover:brightness-105 transition-all"
        >
          <History className="w-5 h-5 shrink-0" style={{ color: accent }} />
          <div>
            <p className="text-sm font-bold">{labels.chatHistoryLabel}</p>
            <p className="text-xs opacity-70 tabular-nums">{consultations.length} sessions · Download</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveDrawer('ratings')}
          style={surfaceStyle}
          className="rounded-2xl p-4 text-left flex items-center gap-3.5 cursor-pointer hover:brightness-105 transition-all"
        >
          <Star className="w-5 h-5 shrink-0" style={{ color: accent }} />
          <div>
            <p className="text-sm font-bold">Ratings Given</p>
            <p className="text-xs opacity-70 tabular-nums">{ratedSessions.length} reviews submitted</p>
          </div>
        </button>

        <div style={surfaceStyle} className="rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 shrink-0" style={{ color: accent }} />
            <div>
              <label htmlFor="profile-language-select" className="text-sm font-bold block">
                {labels.languageLabel}
              </label>
              <p className="text-xs opacity-70">English / हिन्दी / ਪੰਜਾਬੀ</p>
            </div>
          </div>
          <select
            id="profile-language-select"
            value={appLanguage}
            onChange={(e) => onChangeLanguage(e.target.value as AppLanguage)}
            style={mutedSurfaceStyle}
            className="min-h-[38px] px-3 rounded-lg text-xs font-semibold outline-none cursor-pointer"
          >
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Punjabi">Punjabi</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => onOpenSupportLegal('help')}
          style={surfaceStyle}
          className="rounded-2xl p-4 text-left flex items-center gap-3.5 cursor-pointer hover:brightness-105 transition-all"
        >
          <HelpCircle className="w-5 h-5 shrink-0" style={{ color: accent }} />
          <div>
            <p className="text-sm font-bold">{labels.helpCenterLabel}</p>
            <p className="text-xs opacity-70">5 FAQs &amp; contact form</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenSupportLegal('account')}
          style={surfaceStyle}
          className="rounded-2xl p-4 text-left flex items-center gap-3.5 cursor-pointer hover:brightness-105 transition-all"
        >
          <Shield className="w-5 h-5 shrink-0" style={{ color: accent }} />
          <div>
            <p className="text-sm font-bold">{labels.accountSettingsLabel}</p>
            <p className="text-xs opacity-70">Download data &amp; delete account</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onLogout}
          style={surfaceStyle}
          className="rounded-2xl p-4 text-left flex items-center gap-3.5 cursor-pointer hover:brightness-105 transition-all"
        >
          <LogOut className="w-5 h-5 shrink-0 text-rose-400" />
          <div>
            <p className="text-sm font-bold text-rose-400">{labels.logoutLabel}</p>
            <p className="text-xs opacity-70">Return to welcome screen</p>
          </div>
        </button>
      </section>

      {/* Legal Links Section */}
      <section aria-label={labels.legalPagesLabel} style={surfaceStyle} className="rounded-3xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5" style={{ color: accent }} />
          <h2 className={`${headingFontClass} text-xl font-bold`}>{labels.legalPagesLabel}</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {LEGAL_DOCUMENTS.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => onOpenSupportLegal('legal', doc.id)}
              style={mutedSurfaceStyle}
              className="min-h-[44px] px-4 rounded-xl text-xs font-semibold text-left flex items-center justify-between gap-2 cursor-pointer hover:brightness-105"
            >
              <span>{doc.title}</span>
              <span style={{ color: accent }}>→</span>
            </button>
          ))}
        </div>
      </section>

      {/* Theme Presets */}
      <section aria-label="Celestial Themes" className="space-y-3">
        <h2 className={`${headingFontClass} text-xl font-bold`}>Celestial Themes</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.values(THEME_PRESETS).map((preset) => {
            const active = settings.themePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectTheme(preset.id)}
                aria-label={`Select ${preset.name} theme`}
                aria-pressed={active}
                style={{
                  ...surfaceStyle,
                  borderColor: active ? accent : surfaceStyle.borderColor,
                  borderWidth: active ? '2px' : '1px',
                }}
                className="rounded-2xl p-4 text-left flex flex-col justify-between gap-3 cursor-pointer hover:brightness-105 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="w-8 h-8 rounded-full border-2 shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${preset.dark.bgStart}, ${preset.dark.bgMid})`,
                      borderColor: preset.defaultAccent,
                    }}
                  />
                  {active && (
                    <span className="text-xs font-semibold" style={{ color: accent }}>
                      Active
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-bold text-base">{preset.name}</p>
                  <p className="text-xs opacity-70 mt-0.5 leading-snug">{preset.tagline}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Appearance Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section style={surfaceStyle} className="rounded-3xl p-6 space-y-4">
          <h2 className={`${headingFontClass} text-xl font-bold`}>Appearance Mode</h2>
          <p className="text-xs opacity-75">
            Switch between nocturnal cosmos and daylight clarity.
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => onToggleDarkMode(false)}
              aria-pressed={!settings.isDarkMode}
              className="min-h-[44px] rounded-xl px-3 flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: !settings.isDarkMode ? accent : mutedSurfaceStyle.backgroundColor,
                color: !settings.isDarkMode ? '#111116' : undefined,
              }}
            >
              <Sun className="w-4 h-4" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleDarkMode(true)}
              aria-pressed={settings.isDarkMode}
              className="min-h-[44px] rounded-xl px-3 flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: settings.isDarkMode ? accent : mutedSurfaceStyle.backgroundColor,
                color: settings.isDarkMode ? '#111116' : undefined,
              }}
            >
              <Moon className="w-4 h-4" />
              <span>Dark</span>
            </button>
          </div>
        </section>

        <section style={surfaceStyle} className="rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className={`${headingFontClass} text-xl font-bold`}>Accent Color</h2>
            <span className="text-xs font-mono opacity-75">{settings.accentColor.toUpperCase()}</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {ACCENT_PALETTE.map((swatch) => {
              const selected = settings.accentColor.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => onChangeAccentColor(swatch.hex)}
                  aria-label={`Select accent color ${swatch.label}`}
                  aria-pressed={selected}
                  className="w-10 h-10 rounded-full cursor-pointer transition-transform hover:scale-105"
                  style={{
                    backgroundColor: swatch.hex,
                    borderWidth: selected ? '3px' : '2px',
                    borderStyle: 'solid',
                    borderColor: selected ? 'currentColor' : 'transparent',
                  }}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-3 pt-1">
            <label htmlFor="custom-accent-picker" className="text-xs opacity-80">
              Custom Hex Picker
            </label>
            <input
              id="custom-accent-picker"
              type="color"
              value={settings.accentColor}
              onChange={(e) => onChangeAccentColor(e.target.value)}
              className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
            />
          </div>
        </section>

        <section style={surfaceStyle} className="rounded-3xl p-6 space-y-4">
          <h2 className={`${headingFontClass} text-xl font-bold`}>Font Style</h2>
          <div className="space-y-2">
            {FONT_OPTIONS.map((option) => {
              const active = settings.fontStyle === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChangeFontStyle(option.id)}
                  aria-pressed={active}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl flex items-center justify-between text-left text-sm cursor-pointer"
                  style={{
                    backgroundColor: active ? `${accent}26` : mutedSurfaceStyle.backgroundColor,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: active ? accent : 'transparent',
                  }}
                >
                  <span className="font-semibold">{option.label}</span>
                  <span className="text-xs opacity-70">{option.sample}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Edit Profile & Ratings Modals */}
      {activeDrawer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
        >
          <div style={surfaceStyle} className="w-full max-w-lg rounded-3xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <h3 id="profile-modal-title" className={`${headingFontClass} text-xl font-bold`}>
                {activeDrawer === 'edit' ? 'Edit Profile & Photo Crest' : 'Ratings Given'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveDrawer(null)}
                aria-label="Close modal"
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeDrawer === 'edit' && (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <span className="block text-xs font-medium mb-2">
                    Profile Photo Crest (Placeholder)
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {PROFILE_AVATAR_PRESETS.map((preset) => {
                      const active = draftAvatarId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setDraftAvatarId(preset.id)}
                          aria-pressed={active}
                          className="min-h-[56px] rounded-xl p-2 flex flex-col items-center justify-center gap-1 text-[11px] cursor-pointer"
                          style={{
                            backgroundColor: active ? `${accent}24` : mutedSurfaceStyle.backgroundColor,
                            borderWidth: '1.5px',
                            borderStyle: 'solid',
                            borderColor: active ? accent : 'transparent',
                            color: active ? accent : undefined,
                          }}
                        >
                          <ZodiacGlyph signId={preset.id} className="w-5 h-5" />
                          <span className="truncate w-full text-center">
                            {preset.label.split(' ')[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label htmlFor="edit-profile-name" className="block text-xs font-medium mb-1">
                    Full Name
                  </label>
                  <input
                    id="edit-profile-name"
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    style={mutedSurfaceStyle}
                    className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="edit-profile-email" className="block text-xs font-medium mb-1">
                    Email Address
                  </label>
                  <input
                    id="edit-profile-email"
                    type="email"
                    value={draftEmail}
                    onChange={(e) => setDraftEmail(e.target.value)}
                    style={mutedSurfaceStyle}
                    className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-xl font-semibold text-sm cursor-pointer"
                  style={{ backgroundColor: accent, color: '#111116' }}
                >
                  Save Changes
                </button>
              </form>
            )}

            {activeDrawer === 'ratings' && (
              <div className="space-y-2.5 max-h-80 overflow-y-auto">
                {ratedSessions.length === 0 ? (
                  <p className="text-sm opacity-75">No ratings submitted yet.</p>
                ) : (
                  ratedSessions.map((item) => (
                    <div
                      key={item.id}
                      style={mutedSurfaceStyle}
                      className="rounded-2xl p-4 flex items-center justify-between gap-4 text-sm"
                    >
                      <div>
                        <p className="font-semibold">{item.astrologerName}</p>
                        <p className="text-xs opacity-70">
                          {item.channel} · {item.dateLabel}
                        </p>
                        {item.ratingComment && (
                          <p className="text-xs opacity-85 mt-1">{item.ratingComment}</p>
                        )}
                      </div>
                      <span className="font-bold tabular-nums shrink-0" style={{ color: accent }}>
                        ★ {item.ratingGiven}/5
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
