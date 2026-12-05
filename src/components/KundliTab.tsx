import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Gem,
  HeartHandshake,
  Pencil,
  Plus,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import {
  BIRTH_RELATION_OPTIONS,
  BirthProfile,
  FamilyRelation,
  GEMSTONE_REMEDIES,
} from '../data/astrologyData';
import {
  calculateGunMilanScore,
  canAcceptBirthConsent,
  generateSampleKundli,
  KundliChartOutput,
  KundliFormInput,
  validateKundliInput,
} from '../utils/astrologyLogic';

interface KundliTabProps {
  accentColor: string;
  headingFontClass: string;
  surfaceStyle: React.CSSProperties;
  mutedSurfaceStyle: React.CSSProperties;
  savedKundli: KundliFormInput | null;
  birthProfiles: ReadonlyArray<BirthProfile>;
  activeProfileId: string;
  birthConsentAccepted: boolean;
  onAcceptBirthConsent: () => void;
  onSelectBirthProfile: (profile: BirthProfile) => void;
  onAddBirthProfile: (profile: BirthProfile) => void;
  onSaveKundli: (input: KundliFormInput) => void;
}

type KundliSubTab = 'chart' | 'dasha' | 'dosha' | 'milan';

const HOUSE_POSITIONS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 150, y: 74 },
  { x: 75, y: 38 },
  { x: 36, y: 76 },
  { x: 75, y: 150 },
  { x: 36, y: 224 },
  { x: 75, y: 262 },
  { x: 150, y: 226 },
  { x: 225, y: 262 },
  { x: 264, y: 224 },
  { x: 225, y: 150 },
  { x: 264, y: 76 },
  { x: 225, y: 38 },
];

export function KundliTab({
  accentColor,
  headingFontClass,
  surfaceStyle,
  mutedSurfaceStyle,
  savedKundli,
  birthProfiles,
  activeProfileId,
  birthConsentAccepted,
  onAcceptBirthConsent,
  onSelectBirthProfile,
  onAddBirthProfile,
  onSaveKundli,
}: KundliTabProps) {
  const [form, setForm] = useState<KundliFormInput>(
    savedKundli ?? {
      name: '',
      birthDate: '1996-08-14',
      birthTime: '09:30',
      birthPlace: '',
    },
  );
  const [errors, setErrors] = useState<Partial<Record<keyof KundliFormInput, string>>>({});
  const [chart, setChart] = useState<KundliChartOutput | null>(() =>
    savedKundli ? generateSampleKundli(savedKundli) : null,
  );
  const [isEditing, setIsEditing] = useState(!savedKundli);
  const [subTab, setSubTab] = useState<KundliSubTab>('chart');

  // Add family birth profile modal
  const [showAddProfile, setShowAddProfile] = useState(false);
  const [newRelation, setNewRelation] = useState<FamilyRelation>('Spouse');
  const [newProfileForm, setNewProfileForm] = useState<KundliFormInput>({
    name: '',
    birthDate: '1998-04-10',
    birthTime: '11:15',
    birthPlace: '',
  });
  const [newProfileErrors, setNewProfileErrors] = useState<
    Partial<Record<keyof KundliFormInput, string>>
  >({});

  // Birth details consent modal state
  const [pendingKundliCommit, setPendingKundliCommit] = useState<
    | { kind: 'update'; input: KundliFormInput }
    | { kind: 'create'; profile: BirthProfile }
    | null
  >(null);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [consentTermsChecked, setConsentTermsChecked] = useState(false);
  const [consentPrivacyChecked, setConsentPrivacyChecked] = useState(false);

  // Gun Milan selection
  const [milanProfileAId, setMilanProfileAId] = useState<string>(
    birthProfiles[0]?.id ?? 'bp_self',
  );
  const [milanProfileBId, setMilanProfileBId] = useState<string>(
    birthProfiles[1]?.id ?? birthProfiles[0]?.id ?? 'bp_spouse',
  );

  useEffect(() => {
    if (savedKundli) {
      setForm(savedKundli);
      setChart(generateSampleKundli(savedKundli));
    }
  }, [savedKundli]);

  const commitKundliInput = (cleanInput: KundliFormInput) => {
    onSaveKundli(cleanInput);
    setChart(generateSampleKundli(cleanInput));
    setIsEditing(false);
  };

  const commitNewProfile = (created: BirthProfile) => {
    onAddBirthProfile(created);
    setMilanProfileBId(created.id);
    setNewProfileForm({
      name: '',
      birthDate: '1998-04-10',
      birthTime: '11:15',
      birthPlace: '',
    });
    setShowAddProfile(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateKundliInput(form);
    setErrors(validation.errors);
    if (!validation.valid) {
      return;
    }
    const cleanInput: KundliFormInput = {
      name: form.name.trim(),
      birthDate: form.birthDate,
      birthTime: form.birthTime,
      birthPlace: form.birthPlace.trim(),
    };
    if (!birthConsentAccepted) {
      setPendingKundliCommit({ kind: 'update', input: cleanInput });
      setConsentTermsChecked(false);
      setConsentPrivacyChecked(false);
      setShowConsentModal(true);
      return;
    }
    commitKundliInput(cleanInput);
  };

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateKundliInput(newProfileForm);
    setNewProfileErrors(validation.errors);
    if (!validation.valid) return;
    const created: BirthProfile = {
      id: `bp_${Date.now()}`,
      relation: newRelation,
      name: newProfileForm.name.trim(),
      birthDate: newProfileForm.birthDate,
      birthTime: newProfileForm.birthTime,
      birthPlace: newProfileForm.birthPlace.trim(),
    };
    if (!birthConsentAccepted) {
      setPendingKundliCommit({ kind: 'create', profile: created });
      setConsentTermsChecked(false);
      setConsentPrivacyChecked(false);
      setShowAddProfile(false);
      setShowConsentModal(true);
      return;
    }
    commitNewProfile(created);
  };

  const handleConfirmConsent = () => {
    if (!canAcceptBirthConsent(consentTermsChecked, consentPrivacyChecked)) return;
    onAcceptBirthConsent();
    setShowConsentModal(false);
    if (pendingKundliCommit?.kind === 'update') {
      commitKundliInput(pendingKundliCommit.input);
    } else if (pendingKundliCommit?.kind === 'create') {
      commitNewProfile(pendingKundliCommit.profile);
    }
    setPendingKundliCommit(null);
  };

  const profileA = birthProfiles.find((p) => p.id === milanProfileAId) ?? birthProfiles[0];
  const profileB =
    birthProfiles.find((p) => p.id === milanProfileBId) ??
    birthProfiles[1] ??
    birthProfiles[0];
  const milanResult =
    profileA && profileB ? calculateGunMilanScore(profileA, profileB) : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className={`${headingFontClass} text-3xl sm:text-4xl font-bold tracking-tight`}>
            Kundli &amp; Gun Milan
          </h1>
          <p className="text-sm opacity-75 mt-1">
            Switch between family birth profiles, explore North Indian charts, Dasha, Dosha, Gun
            Milan, and general remedies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddProfile(true)}
            className="min-h-[40px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: accentColor,
              color: '#111116',
            }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Family Profile</span>
          </button>

          {chart && !isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: `${accentColor}22`,
                color: accentColor,
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: `${accentColor}44`,
              }}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Active</span>
            </button>
          )}
        </div>
      </div>

      {/* Multiple Birth Profiles Bar */}
      <section aria-label="Saved birth profiles" className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold opacity-75">
          <Users className="w-4 h-4" style={{ color: accentColor }} />
          <span>Birth Profiles ({birthProfiles.length})</span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {birthProfiles.map((profile) => {
            const active = profile.id === activeProfileId;
            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => onSelectBirthProfile(profile)}
                aria-pressed={active}
                className="min-h-[44px] px-4 py-2 rounded-2xl text-left cursor-pointer transition-all"
                style={{
                  ...surfaceStyle,
                  backgroundColor: active ? `${accentColor}24` : surfaceStyle.backgroundColor,
                  borderColor: active ? accentColor : surfaceStyle.borderColor,
                  borderWidth: active ? '1.5px' : '1px',
                }}
              >
                <p className="text-xs font-bold" style={{ color: active ? accentColor : undefined }}>
                  {profile.name}
                </p>
                <p className="text-[11px] opacity-70 tabular-nums">
                  {profile.relation} · {profile.birthPlace}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {isEditing && (
          <form
            onSubmit={handleSubmit}
            noValidate
            style={surfaceStyle}
            className="lg:col-span-5 rounded-3xl p-6 space-y-4"
          >
            <div>
              <label htmlFor="kundli-name" className="block text-sm font-medium mb-1.5">
                Full Name
              </label>
              <input
                id="kundli-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Aarav Mehta"
                style={mutedSurfaceStyle}
                className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none focus-visible:ring-2"
              />
              {errors.name && (
                <p className="text-xs mt-1 font-medium text-rose-400" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="kundli-date" className="block text-sm font-medium mb-1.5">
                  Date of Birth
                </label>
                <input
                  id="kundli-date"
                  type="date"
                  value={form.birthDate}
                  onChange={(e) => setForm((f) => ({ ...f, birthDate: e.target.value }))}
                  style={mutedSurfaceStyle}
                  className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none focus-visible:ring-2 tabular-nums"
                />
                {errors.birthDate && (
                  <p className="text-xs mt-1 font-medium text-rose-400" role="alert">
                    {errors.birthDate}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="kundli-time" className="block text-sm font-medium mb-1.5">
                  Time of Birth
                </label>
                <input
                  id="kundli-time"
                  type="time"
                  value={form.birthTime}
                  onChange={(e) => setForm((f) => ({ ...f, birthTime: e.target.value }))}
                  style={mutedSurfaceStyle}
                  className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none focus-visible:ring-2 tabular-nums"
                />
                {errors.birthTime && (
                  <p className="text-xs mt-1 font-medium text-rose-400" role="alert">
                    {errors.birthTime}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="kundli-place" className="block text-sm font-medium mb-1.5">
                Place of Birth
              </label>
              <input
                id="kundli-place"
                type="text"
                value={form.birthPlace}
                onChange={(e) => setForm((f) => ({ ...f, birthPlace: e.target.value }))}
                placeholder="City, Country"
                style={mutedSurfaceStyle}
                className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none focus-visible:ring-2"
              />
              {errors.birthPlace && (
                <p className="text-xs mt-1 font-medium text-rose-400" role="alert">
                  {errors.birthPlace}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl font-semibold text-sm cursor-pointer transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: accentColor,
                color: '#111116',
              }}
            >
              Generate
            </button>
          </form>
        )}

        <section
          aria-label="Kundli Chart Output"
          style={surfaceStyle}
          className={`${isEditing ? 'lg:col-span-7' : 'lg:col-span-12'} rounded-3xl p-6 space-y-6`}
        >
          {!chart ? (
            <div className="py-14 text-center space-y-2 opacity-75">
              <p className={`${headingFontClass} text-xl font-semibold`}>
                Your Birth Chart Awaits
              </p>
              <p className="text-sm max-w-sm mx-auto">
                Enter birth details once or select a saved family profile to view Chart, Dasha,
                Dosha, and Gun Milan.
              </p>
            </div>
          ) : (
            <div className="space-y-6" data-testid="kundli-output">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-current/10">
                <div>
                  <h2 className={`${headingFontClass} text-2xl font-bold`}>{chart.name}</h2>
                  <p className="text-xs opacity-75 tabular-nums">
                    {chart.birthDate} at {chart.birthTime} · {chart.birthPlace}
                  </p>
                  <p className="text-xs font-semibold mt-1" style={{ color: accentColor }}>
                    Lagna: {chart.lagna.name} · Moon: {chart.moonSign.name} · {chart.nakshatra}
                  </p>
                </div>

                {/* Sub-tabs: Chart / Dasha / Dosha / Gun Milan */}
                <div
                  role="tablist"
                  aria-label="Kundli sections"
                  style={mutedSurfaceStyle}
                  className="inline-flex flex-wrap items-center p-1 rounded-xl gap-1 self-start"
                >
                  {(
                    [
                      { id: 'chart', label: 'Chart' },
                      { id: 'dasha', label: 'Dasha' },
                      { id: 'dosha', label: 'Dosha' },
                      { id: 'milan', label: 'Gun Milan' },
                    ] as const
                  ).map((tab) => {
                    const active = subTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSubTab(tab.id)}
                        className="min-h-[36px] px-3.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
                        style={{
                          backgroundColor: active ? accentColor : 'transparent',
                          color: active ? '#111116' : undefined,
                        }}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {subTab === 'chart' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-6 flex justify-center">
                    <svg
                      viewBox="0 0 300 300"
                      className="w-full max-w-[300px] aspect-square"
                      role="img"
                      aria-label="North Indian Kundli birth chart"
                    >
                      <rect
                        x="2"
                        y="2"
                        width="296"
                        height="296"
                        fill="none"
                        stroke={accentColor}
                        strokeOpacity="0.8"
                        strokeWidth="1.6"
                      />
                      <line
                        x1="2"
                        y1="2"
                        x2="298"
                        y2="298"
                        stroke={accentColor}
                        strokeOpacity="0.65"
                        strokeWidth="1.2"
                      />
                      <line
                        x1="298"
                        y1="2"
                        x2="2"
                        y2="298"
                        stroke={accentColor}
                        strokeOpacity="0.65"
                        strokeWidth="1.2"
                      />
                      <polygon
                        points="150,2 298,150 150,298 2,150"
                        fill="none"
                        stroke={accentColor}
                        strokeOpacity="0.8"
                        strokeWidth="1.4"
                      />

                      {HOUSE_POSITIONS.map((pos, idx) => (
                        <text
                          key={idx}
                          x={pos.x}
                          y={pos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="currentColor"
                          fontSize={idx === 0 ? '10.5' : '9.5'}
                          fontWeight={idx === 0 ? '700' : '500'}
                        >
                          {chart.houseLabels[idx]}
                        </text>
                      ))}
                    </svg>
                  </div>

                  <div className="md:col-span-6 overflow-x-auto">
                    <table className="w-full text-left text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-current/15 opacity-70">
                          <th className="py-2 pr-2 font-semibold">Planet</th>
                          <th className="py-2 px-2 font-semibold">Sign</th>
                          <th className="py-2 pl-2 text-right font-semibold">Degree</th>
                        </tr>
                      </thead>
                      <tbody>
                        {chart.placements.map((row) => (
                          <tr key={row.planet} className="border-b border-current/10 last:border-0">
                            <td className="py-2 pr-2 font-medium">{row.planet}</td>
                            <td className="py-2 px-2 opacity-85">
                              {row.sign} (H{row.house})
                            </td>
                            <td className="py-2 pl-2 text-right font-mono opacity-80">
                              {row.degree}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {subTab === 'dasha' && (
                <div className="space-y-3" data-testid="kundli-dasha-panel">
                  <h3 className={`${headingFontClass} text-lg font-bold`}>
                    Vimshottari Mahadasha Timeline
                  </h3>
                  <ul className="space-y-2.5 text-sm leading-relaxed opacity-90">
                    {chart.dashaSummary.map((line, i) => (
                      <li key={i} style={mutedSurfaceStyle} className="rounded-xl p-4">
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {subTab === 'dosha' && (
                <div className="space-y-3" data-testid="kundli-dosha-panel">
                  <h3 className={`${headingFontClass} text-lg font-bold`}>
                    Dosha Overview (Sample)
                  </h3>
                  <ul className="space-y-2.5 text-sm leading-relaxed opacity-90">
                    {chart.doshaSummary.map((line, i) => (
                      <li key={i} style={mutedSurfaceStyle} className="rounded-xl p-4">
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {subTab === 'milan' && (
                <div className="space-y-5" data-testid="kundli-milan-panel">
                  <div className="flex items-center gap-2">
                    <HeartHandshake className="w-5 h-5" style={{ color: accentColor }} />
                    <h3 className={`${headingFontClass} text-lg font-bold`}>
                      Gun Milan Compatibility
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="milan-profile-a" className="block text-xs font-semibold mb-1.5">
                        First Profile
                      </label>
                      <select
                        id="milan-profile-a"
                        value={milanProfileAId}
                        onChange={(e) => setMilanProfileAId(e.target.value)}
                        style={mutedSurfaceStyle}
                        className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none cursor-pointer"
                      >
                        {birthProfiles.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.relation})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="milan-profile-b" className="block text-xs font-semibold mb-1.5">
                        Second Profile
                      </label>
                      <select
                        id="milan-profile-b"
                        value={milanProfileBId}
                        onChange={(e) => setMilanProfileBId(e.target.value)}
                        style={mutedSurfaceStyle}
                        className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none cursor-pointer"
                      >
                        {birthProfiles.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.relation})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {milanResult && (
                    <div style={mutedSurfaceStyle} className="rounded-2xl p-5 space-y-3">
                      <div className="flex items-baseline justify-between gap-4 tabular-nums">
                        <span className="text-xs font-semibold opacity-75">
                          Ashtakoot Compatibility Score
                        </span>
                        <span className="text-2xl font-bold" style={{ color: accentColor }}>
                          {milanResult.scoreOutOf36} / 36
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-black/25 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.round((milanResult.scoreOutOf36 / 36) * 100)}%`,
                            backgroundColor: accentColor,
                          }}
                        />
                      </div>
                      <p className="text-sm leading-relaxed opacity-90">{milanResult.summary}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Gemstone & Remedies (Informational Guidance Only) */}
      <section
        aria-label="Gemstone and remedies"
        style={surfaceStyle}
        className="rounded-3xl p-6 space-y-4"
        data-testid="gemstone-remedies-section"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Gem className="w-5 h-5" style={{ color: accentColor }} />
            <h2 className={`${headingFontClass} text-xl font-bold`}>
              Gemstone &amp; Traditional Remedies
            </h2>
          </div>
          <span className="text-xs font-semibold opacity-75">Informational Only</span>
        </div>

        <div
          style={mutedSurfaceStyle}
          className="rounded-2xl p-3.5 flex items-start gap-2.5 text-xs leading-relaxed opacity-85"
        >
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" style={{ color: accentColor }} />
          <p>
            General guidance note: Traditional gemstone and remedy notes below are informational
            only and do not guarantee specific outcomes or replace professional advice.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {GEMSTONE_REMEDIES.map((item) => (
            <div key={item.planet} style={mutedSurfaceStyle} className="rounded-2xl p-4 space-y-1.5">
              <p className="text-xs font-semibold" style={{ color: accentColor }}>
                {item.planet}
              </p>
              <p className="text-sm font-bold">{item.gemstone}</p>
              <p className="text-xs opacity-75">
                {item.metal} · {item.day}
              </p>
              <p className="text-xs opacity-85 leading-relaxed pt-1">{item.guidance}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Add Family Birth Profile Modal */}
      {showAddProfile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-profile-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
        >
          <form
            onSubmit={handleCreateProfile}
            noValidate
            style={surfaceStyle}
            className="w-full max-w-md rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4">
              <h3 id="add-profile-title" className={`${headingFontClass} text-xl font-bold`}>
                Add Birth Profile
              </h3>
              <button
                type="button"
                onClick={() => setShowAddProfile(false)}
                aria-label="Close add profile modal"
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label htmlFor="bp-relation" className="block text-xs font-semibold mb-1.5">
                Relationship
              </label>
              <select
                id="bp-relation"
                value={newRelation}
                onChange={(e) => setNewRelation(e.target.value as FamilyRelation)}
                style={mutedSurfaceStyle}
                className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none cursor-pointer"
              >
                {BIRTH_RELATION_OPTIONS.map((rel) => (
                  <option key={rel} value={rel}>
                    {rel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bp-name" className="block text-xs font-semibold mb-1.5">
                Full Name
              </label>
              <input
                id="bp-name"
                type="text"
                value={newProfileForm.name}
                onChange={(e) => setNewProfileForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Kabir Mehta"
                style={mutedSurfaceStyle}
                className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none"
              />
              {newProfileErrors.name && (
                <p className="text-xs mt-1 text-rose-400">{newProfileErrors.name}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bp-date" className="block text-xs font-semibold mb-1.5">
                  Birth Date
                </label>
                <input
                  id="bp-date"
                  type="date"
                  value={newProfileForm.birthDate}
                  onChange={(e) => setNewProfileForm((f) => ({ ...f, birthDate: e.target.value }))}
                  style={mutedSurfaceStyle}
                  className="w-full min-h-[44px] px-3 rounded-xl text-sm outline-none tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="bp-time" className="block text-xs font-semibold mb-1.5">
                  Birth Time
                </label>
                <input
                  id="bp-time"
                  type="time"
                  value={newProfileForm.birthTime}
                  onChange={(e) => setNewProfileForm((f) => ({ ...f, birthTime: e.target.value }))}
                  style={mutedSurfaceStyle}
                  className="w-full min-h-[44px] px-3 rounded-xl text-sm outline-none tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="bp-place" className="block text-xs font-semibold mb-1.5">
                Birth Place
              </label>
              <input
                id="bp-place"
                type="text"
                value={newProfileForm.birthPlace}
                onChange={(e) => setNewProfileForm((f) => ({ ...f, birthPlace: e.target.value }))}
                placeholder="City, Country"
                style={mutedSurfaceStyle}
                className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none"
              />
              {newProfileErrors.birthPlace && (
                <p className="text-xs mt-1 text-rose-400">{newProfileErrors.birthPlace}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl font-semibold text-sm cursor-pointer"
              style={{ backgroundColor: accentColor, color: '#111116' }}
            >
              Save Profile
            </button>
          </form>
        </div>
      )}

      {/* Birth Details Consent Dialog */}
      {showConsentModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="birth-consent-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        >
          <div style={surfaceStyle} className="w-full max-w-md rounded-3xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
                >
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="birth-consent-title" className={`${headingFontClass} text-xl font-bold`}>
                    Birth Details Consent
                  </h3>
                  <p className="text-xs opacity-75">
                    We use your birth details to generate your Kundli and horoscope.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowConsentModal(false);
                  setPendingKundliCommit(null);
                }}
                aria-label="Close consent dialog"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <label className="flex items-start gap-3 cursor-pointer p-3 rounded-2xl" style={mutedSurfaceStyle}>
                <input
                  type="checkbox"
                  checked={consentTermsChecked}
                  onChange={(e) => setConsentTermsChecked(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-amber-400"
                />
                <span>I agree to the Terms &amp; Conditions</span>
              </label>
              <label className="flex items-start gap-3 cursor-pointer p-3 rounded-2xl" style={mutedSurfaceStyle}>
                <input
                  type="checkbox"
                  checked={consentPrivacyChecked}
                  onChange={(e) => setConsentPrivacyChecked(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-amber-400"
                />
                <span>I agree to the Privacy Policy</span>
              </label>
            </div>

            <button
              type="button"
              disabled={!canAcceptBirthConsent(consentTermsChecked, consentPrivacyChecked)}
              onClick={handleConfirmConsent}
              className="w-full min-h-[46px] rounded-xl font-semibold text-sm cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              style={{ backgroundColor: accentColor, color: '#111116' }}
            >
              Continue to Kundli
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
