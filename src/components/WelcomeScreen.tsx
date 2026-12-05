import { useState } from 'react';
import { Camera, Check, ChevronLeft, ChevronRight, ShieldCheck, Sparkles } from 'lucide-react';
import {
  GUIDANCE_INTERESTS,
  GuidanceInterest,
  INTRO_SLIDES,
  PROFILE_AVATAR_PRESETS,
} from '../data/astrologyData';
import { ZodiacWheel3D } from './ZodiacWheel3D';
import { ZodiacGlyph } from './ZodiacGlyph';

interface WelcomeScreenProps {
  accentColor: string;
  isDarkMode: boolean;
  headingFontClass: string;
  initialInterests: GuidanceInterest[];
  initialPhone: string;
  initialName: string;
  initialAvatarId: string;
  onCompleteOnboarding: (payload: {
    interests: GuidanceInterest[];
    phone: string;
    name: string;
    avatarId: string;
    isUnder18: boolean;
  }) => void;
}

type OnboardingStage = 'welcome' | 'slides' | 'quiz' | 'otp';

export function WelcomeScreen({
  accentColor,
  isDarkMode,
  headingFontClass,
  initialInterests,
  initialPhone,
  initialName,
  initialAvatarId,
  onCompleteOnboarding,
}: WelcomeScreenProps) {
  const [stage, setStage] = useState<OnboardingStage>('welcome');
  const [slideIndex, setSlideIndex] = useState(0);
  const [selectedInterests, setSelectedInterests] = useState<GuidanceInterest[]>(
    initialInterests.length > 0 ? initialInterests : ['Career', 'Love'],
  );
  const [phone, setPhone] = useState(initialPhone || '+91 98765 43210');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('1234');
  const [name, setName] = useState(initialName || 'Aarav Mehta');
  const [avatarId, setAvatarId] = useState(initialAvatarId || 'leo');
  const [photoUploadLabel, setPhotoUploadLabel] = useState<string | null>(null);
  const [isUnder18, setIsUnder18] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);

  const surfaceBg = isDarkMode ? 'rgba(20, 24, 51, 0.88)' : 'rgba(255, 255, 255, 0.94)';
  const mutedBg = isDarkMode ? 'rgba(28, 34, 70, 0.72)' : 'rgba(239, 240, 250, 0.9)';
  const borderCol = isDarkMode ? 'rgba(255, 255, 255, 0.16)' : 'rgba(21, 24, 43, 0.14)';

  const cardStyle: React.CSSProperties = {
    backgroundColor: surfaceBg,
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: borderCol,
  };

  const toggleInterest = (topic: GuidanceInterest) => {
    setSelectedInterests((prev) =>
      prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic],
    );
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      if (phone.trim().length < 6) {
        setOtpError('Please enter a valid sample phone number.');
        return;
      }
      setOtpError(null);
      setOtpSent(true);
      return;
    }
    if (otpCode.trim().length < 4) {
      setOtpError('Enter the 4-digit sample OTP (e.g. 1234).');
      return;
    }
    setOtpError(null);
    onCompleteOnboarding({
      interests: selectedInterests.length > 0 ? selectedInterests : ['Career'],
      phone: phone.trim(),
      name: name.trim() || 'Aarav Mehta',
      avatarId,
      isUnder18,
    });
  };

  if (stage === 'welcome') {
    return (
      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 py-12">
        <div className="animate-welcome-enter w-full max-w-lg flex flex-col items-center text-center gap-8">
          <ZodiacWheel3D accentColor={accentColor} isDarkMode={isDarkMode} size={248} />

          <div className="space-y-3">
            <h1
              className={`${headingFontClass} text-4xl sm:text-5xl font-bold tracking-tight text-balance`}
            >
              Ask the Stars
            </h1>
            <p className="text-base sm:text-lg opacity-80 max-w-md mx-auto leading-relaxed">
              Your questions, answered by the stars.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setStage('slides')}
            className="w-full max-w-xs min-h-[52px] px-8 py-3.5 rounded-2xl font-semibold text-base tracking-wide cursor-pointer transition-transform duration-150 hover:scale-[1.02] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-4"
            style={{
              borderWidth: '1.5px',
              borderStyle: 'solid',
              borderColor: accentColor,
              background: `linear-gradient(135deg, ${accentColor}38, ${accentColor}14)`,
              boxShadow: `0 0 28px ${accentColor}40`,
              outlineColor: accentColor,
            }}
          >
            Get Started
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 py-10">
      <div
        style={cardStyle}
        className="w-full max-w-xl rounded-3xl p-6 sm:p-8 backdrop-blur-md shadow-2xl space-y-6"
      >
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-semibold tracking-wide" style={{ color: accentColor }}>
            {stage === 'slides' && `Intro · ${slideIndex + 1} of ${INTRO_SLIDES.length}`}
            {stage === 'quiz' && 'Guidance Quiz'}
            {stage === 'otp' && 'Phone Verification & Profile'}
          </span>
          <button
            type="button"
            onClick={() =>
              onCompleteOnboarding({
                interests: selectedInterests.length > 0 ? selectedInterests : ['Career'],
                phone,
                name,
                avatarId,
                isUnder18,
              })
            }
            className="min-h-[36px] px-3 rounded-lg text-xs font-semibold opacity-75 hover:opacity-100 cursor-pointer"
          >
            Skip to App
          </button>
        </div>

        {stage === 'slides' && (
          <div className="space-y-6" data-testid="onboarding-slides">
            <div className="flex flex-col items-center text-center py-4 space-y-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{
                  backgroundColor: `${accentColor}22`,
                  color: accentColor,
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: `${accentColor}44`,
                }}
              >
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className={`${headingFontClass} text-2xl sm:text-3xl font-bold`}>
                {INTRO_SLIDES[slideIndex].title}
              </h2>
              <p className="text-sm sm:text-base opacity-80 max-w-md leading-relaxed">
                {INTRO_SLIDES[slideIndex].subtitle}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2">
              {INTRO_SLIDES.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setSlideIndex(idx)}
                  className="h-2.5 rounded-full transition-all cursor-pointer"
                  style={{
                    width: slideIndex === idx ? '28px' : '10px',
                    backgroundColor: slideIndex === idx ? accentColor : borderCol,
                  }}
                />
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  slideIndex === 0 ? setStage('welcome') : setSlideIndex((i) => i - 1)
                }
                className="min-h-[44px] px-4 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: mutedBg }}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  slideIndex < INTRO_SLIDES.length - 1
                    ? setSlideIndex((i) => i + 1)
                    : setStage('quiz')
                }
                className="min-h-[44px] px-6 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: accentColor, color: '#111116' }}
              >
                <span>{slideIndex < INTRO_SLIDES.length - 1 ? 'Next' : 'Continue'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {stage === 'quiz' && (
          <div className="space-y-6" data-testid="onboarding-quiz">
            <div>
              <h2 className={`${headingFontClass} text-2xl sm:text-3xl font-bold`}>
                What would you like guidance on?
              </h2>
              <p className="text-sm opacity-75 mt-1">
                Pick one or more areas so your Home screen prioritizes matching astrologers.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {GUIDANCE_INTERESTS.map((topic) => {
                const selected = selectedInterests.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleInterest(topic)}
                    className="min-h-[48px] px-4 rounded-2xl text-sm font-semibold flex items-center justify-between gap-2 cursor-pointer transition-all"
                    style={{
                      backgroundColor: selected ? `${accentColor}26` : mutedBg,
                      color: selected ? accentColor : undefined,
                      borderWidth: '1.5px',
                      borderStyle: 'solid',
                      borderColor: selected ? accentColor : borderCol,
                    }}
                  >
                    <span>{topic}</span>
                    {selected && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStage('slides')}
                className="min-h-[44px] px-4 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: mutedBg }}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={() => setStage('otp')}
                className="min-h-[44px] px-6 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: accentColor, color: '#111116' }}
              >
                <span>Save &amp; Continue</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {stage === 'otp' && (
          <form onSubmit={handleFinish} className="space-y-5" data-testid="onboarding-otp">
            <div>
              <h2 className={`${headingFontClass} text-2xl font-bold`}>
                Sign In with Phone OTP
              </h2>
              <p className="text-xs opacity-75 mt-1">
                Sample phone OTP flow + profile photo placeholder (no real SMS sent).
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="onb-name" className="block text-xs font-semibold mb-1">
                  Display Name
                </label>
                <input
                  id="onb-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ backgroundColor: mutedBg, borderWidth: '1px', borderStyle: 'solid', borderColor: borderCol }}
                  className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none"
                />
              </div>

              <div>
                <label htmlFor="onb-phone" className="block text-xs font-semibold mb-1">
                  Mobile Number (Mock OTP)
                </label>
                <input
                  id="onb-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ backgroundColor: mutedBg, borderWidth: '1px', borderStyle: 'solid', borderColor: borderCol }}
                  className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none tabular-nums"
                />
              </div>

              {otpSent && (
                <div>
                  <label htmlFor="onb-otp" className="block text-xs font-semibold mb-1">
                    Enter 4-Digit Sample OTP (Use 1234)
                  </label>
                  <input
                    id="onb-otp"
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    style={{ backgroundColor: mutedBg, borderWidth: '1px', borderStyle: 'solid', borderColor: accentColor }}
                    className="w-full min-h-[44px] px-3.5 rounded-xl text-sm tracking-widest font-mono outline-none"
                  />
                </div>
              )}

              {/* Profile Photo Upload Placeholder */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">Profile Photo Placeholder</span>
                  <button
                    type="button"
                    onClick={() => setPhotoUploadLabel('Celestial portrait uploaded (sample)')}
                    className="min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                  </button>
                </div>
                {photoUploadLabel && (
                  <p className="text-xs text-emerald-400 font-medium">{photoUploadLabel}</p>
                )}
                <div className="grid grid-cols-4 gap-2">
                  {PROFILE_AVATAR_PRESETS.map((preset) => {
                    const selected = avatarId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setAvatarId(preset.id)}
                        aria-label={`Choose ${preset.label} avatar`}
                        aria-pressed={selected}
                        className="min-h-[56px] rounded-xl p-2 flex flex-col items-center justify-center gap-1 text-[11px] cursor-pointer"
                        style={{
                          backgroundColor: selected ? `${accentColor}26` : mutedBg,
                          borderWidth: '1.5px',
                          borderStyle: 'solid',
                          borderColor: selected ? accentColor : borderCol,
                          color: selected ? accentColor : undefined,
                        }}
                      >
                        <ZodiacGlyph signId={preset.id} className="w-5 h-5" />
                        <span className="truncate w-full text-center">{preset.label.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Age Check (18+ required for paid sessions) */}
              <div
                style={{
                  backgroundColor: mutedBg,
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: isUnder18 ? '#F59E0B88' : borderCol,
                }}
                className="rounded-2xl p-3.5 space-y-2.5"
              >
                <p className="text-xs font-semibold">Age Confirmation</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={!isUnder18}
                    onClick={() => setIsUnder18(false)}
                    className="min-h-[40px] px-3 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: !isUnder18 ? accentColor : 'transparent',
                      color: !isUnder18 ? '#111116' : undefined,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      borderColor: !isUnder18 ? accentColor : borderCol,
                    }}
                  >
                    18 or older
                  </button>
                  <button
                    type="button"
                    aria-pressed={isUnder18}
                    onClick={() => setIsUnder18(true)}
                    className="min-h-[40px] px-3 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: isUnder18 ? '#F59E0B33' : 'transparent',
                      color: isUnder18 ? '#FBBF24' : undefined,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      borderColor: isUnder18 ? '#F59E0B' : borderCol,
                    }}
                  >
                    Under 18
                  </button>
                </div>
                {isUnder18 && (
                  <p role="alert" className="text-xs font-medium text-amber-300">
                    You must be 18 or older to book paid sessions.
                  </p>
                )}
              </div>
            </div>

            {otpError && (
              <p role="alert" className="text-xs font-medium text-rose-400">
                {otpError}
              </p>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStage('quiz')}
                className="min-h-[44px] px-4 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: mutedBg }}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="submit"
                className="min-h-[46px] px-6 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: accentColor, color: '#111116' }}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{otpSent ? 'Verify & Enter App' : 'Send Sample OTP'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
