import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_BIRTH_PROFILES,
  RECHARGE_PACKS,
  SAMPLE_ASTROLOGERS,
  THEME_PRESETS,
} from '../data/astrologyData';
import {
  appendAstrologerReview,
  applySessionProblemReport,
  applyThemePreset,
  buildSessionSummaryText,
  buildUserDataExportText,
  calculateDiscountedPackPrice,
  calculateGunMilanScore,
  calculateRechargeTotal,
  canAcceptBirthConsent,
  createOfflineContentCache,
  deductChatMinute,
  evaluateChatNonResponse,
  filterAndSortAstrologers,
  generateSampleKundli,
  getConsultationStartCheck,
  getDefaultSession,
  getDefaultSettings,
  isLowWalletBalance,
  parseOfflineContentCache,
  parseStoredSession,
  parseStoredSettings,
  sortAstrologersByInterests,
  validateCouponCode,
  validateKundliInput,
} from './astrologyLogic';
import { analyticsService } from '../services/analyticsService';

test('parseStoredSettings falls back cleanly on null or corrupted JSON', () => {
  const defaults = getDefaultSettings();
  assert.deepEqual(parseStoredSettings(null), defaults);
  assert.deepEqual(parseStoredSettings('{invalid-json'), defaults);
});

test('parseStoredSettings preserves valid persisted theme, accent, mode, and font', () => {
  const raw = JSON.stringify({
    themePreset: 'royalGold',
    isDarkMode: false,
    accentColor: '#D4AF37',
    fontStyle: 'classic',
  });
  const parsed = parseStoredSettings(raw);
  assert.equal(parsed.themePreset, 'royalGold');
  assert.equal(parsed.isDarkMode, false);
  assert.equal(parsed.accentColor, '#D4AF37');
  assert.equal(parsed.fontStyle, 'classic');
});

test('applyThemePreset sets Mystic Rose to light mode and Ocean Aurora to dark mode', () => {
  const rose = applyThemePreset('mysticRose');
  assert.equal(rose.isDarkMode, false);
  assert.equal(rose.accentColor, THEME_PRESETS.mysticRose.defaultAccent);

  const aurora = applyThemePreset('oceanAurora');
  assert.equal(aurora.isDarkMode, true);
  assert.equal(aurora.accentColor, THEME_PRESETS.oceanAurora.defaultAccent);
});

test('filterAndSortAstrologers filters by category, language, favourites, blocked, and sorts properly', () => {
  const tarotPunjabi = filterAndSortAstrologers(SAMPLE_ASTROLOGERS, {
    category: 'Tarot',
    language: 'Punjabi',
  });
  assert.equal(tarotPunjabi.length, 1);
  assert.equal(tarotPunjabi[0]?.id, 'a4');

  const favOnly = filterAndSortAstrologers(SAMPLE_ASTROLOGERS, {
    onlyFavourites: true,
    favouriteIds: ['a1', 'a4'],
    blockedIds: ['a4'],
  });
  assert.equal(favOnly.length, 1);
  assert.equal(favOnly[0]?.id, 'a1');

  const priceSorted = filterAndSortAstrologers(SAMPLE_ASTROLOGERS, {
    sortBy: 'priceLowToHigh',
  });
  assert.equal(priceSorted[0]?.pricePerMinute, 15);
  assert.equal(priceSorted[priceSorted.length - 1]?.pricePerMinute, 30);

  const onlineSorted = filterAndSortAstrologers(SAMPLE_ASTROLOGERS, {
    sortBy: 'onlineFirst',
  });
  assert.equal(onlineSorted[0]?.isOnline, true);
});

test('sortAstrologersByInterests ranks astrologers matching quiz interests higher', () => {
  const sorted = sortAstrologersByInterests(SAMPLE_ASTROLOGERS, ['Finance', 'Health']);
  assert.ok(sorted[0]!.specialties.includes('Finance'));
  assert.ok(sorted[0]!.specialties.includes('Health'));
});

test('wallet recharge bonus, coupon discounts, and per-minute chat deduction behave accurately', () => {
  const bonusPack = RECHARGE_PACKS.find((p) => p.amountInr === 249)!;
  assert.equal(calculateRechargeTotal(bonusPack), 299);

  const first50 = validateCouponCode('first50', false);
  assert.equal(first50.valid, true);
  assert.equal(first50.discountPercent, 50);
  assert.equal(calculateDiscountedPackPrice(249, first50.discountPercent), 125);

  const first50Used = validateCouponCode('FIRST50', true);
  assert.equal(first50Used.valid, false);

  const weekend = validateCouponCode('WEEKEND10', true);
  assert.equal(weekend.valid, true);
  assert.equal(weekend.discountPercent, 10);
  assert.equal(calculateDiscountedPackPrice(499, weekend.discountPercent), 449);

  const invalid = validateCouponCode('BADCODE', false);
  assert.equal(invalid.valid, false);

  const step1 = deductChatMinute(40, 25);
  assert.equal(step1.deductedInr, 25);
  assert.equal(step1.nextBalanceInr, 15);
  assert.equal(step1.depleted, false);
  assert.equal(isLowWalletBalance(step1.nextBalanceInr, 25), true);

  const step2 = deductChatMinute(step1.nextBalanceInr, 25);
  assert.equal(step2.deductedInr, 15);
  assert.equal(step2.nextBalanceInr, 0);
  assert.equal(step2.depleted, true);
});

test('parseStoredSession restores saved Kundli birth details, interests, and balance', () => {
  const defaults = getDefaultSession();
  assert.equal(parseStoredSession(null).walletBalanceInr, defaults.walletBalanceInr);

  const saved = parseStoredSession(
    JSON.stringify({
      walletBalanceInr: 320,
      appLanguage: 'Punjabi',
      guidanceInterests: ['Finance', 'Spiritual'],
      monthlyPlusSubscribed: true,
      savedKundli: {
        name: 'Aarav Mehta',
        birthDate: '1996-08-14',
        birthTime: '09:30',
        birthPlace: 'Jaipur, India',
      },
    }),
  );
  assert.equal(saved.walletBalanceInr, 320);
  assert.equal(saved.appLanguage, 'Punjabi');
  assert.deepEqual(saved.guidanceInterests, ['Finance', 'Spiritual']);
  assert.equal(saved.monthlyPlusSubscribed, true);
  assert.equal(saved.savedKundli?.name, 'Aarav Mehta');
});

test('validateKundliInput rejects empty required fields and accepts complete birth details', () => {
  const invalid = validateKundliInput({
    name: '  ',
    birthDate: '',
    birthTime: '09:30',
    birthPlace: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.birthDate);
  assert.ok(invalid.errors.birthPlace);

  const valid = validateKundliInput({
    name: 'Aarav Mehta',
    birthDate: '1996-08-14',
    birthTime: '09:30',
    birthPlace: 'Jaipur, India',
  });
  assert.equal(valid.valid, true);
});

test('generateSampleKundli includes all 12 houses, planet names, Dasha, and Dosha summaries', () => {
  const chart = generateSampleKundli({
    name: 'Aarav Mehta',
    birthDate: '1996-08-14',
    birthTime: '09:30',
    birthPlace: 'Jaipur, India',
  });
  assert.equal(chart.houseLabels.length, 12);
  assert.equal(chart.placements.length, 10);
  assert.ok(chart.houseLabels.some((h) => h.includes('Sun')));
  assert.equal(chart.dashaSummary.length, 3);
  assert.equal(chart.doshaSummary.length, 3);
});

test('calculateGunMilanScore returns deterministic score out of 36 and summary', () => {
  const [p1, p2] = INITIAL_BIRTH_PROFILES;
  const result = calculateGunMilanScore(p1, p2);
  assert.ok(result.scoreOutOf36 >= 18 && result.scoreOutOf36 <= 36);
  assert.ok(result.summary.includes(p1.name));
  assert.ok(result.summary.includes(p2.name));
});

test('buildSessionSummaryText formats consultation summary with refund status for export', () => {
  const txt = buildSessionSummaryText({
    id: 'hist_1',
    astrologerId: 'a1',
    astrologerName: 'Acharya Devika Sharma',
    channel: 'Chat',
    durationSeconds: 180,
    amountDeductedInr: 60,
    ratingGiven: 5,
    ratingComment: 'Very calm guidance',
    refundStatus: 'Under review',
    problemReason: 'Call dropped',
    dateLabel: 'Yesterday, 07:45 PM',
  });
  assert.ok(txt.includes('Acharya Devika Sharma'));
  assert.ok(txt.includes('3 min'));
  assert.ok(txt.includes('₹60'));
  assert.ok(txt.includes('5/5'));
  assert.ok(txt.includes('Refund status: Under review'));
  assert.ok(txt.includes('Reported Issue: Call dropped'));
});

test('getConsultationStartCheck enforces 18+ age check and minimum wallet balance', () => {
  const underAge = getConsultationStartCheck({
    isUnder18: true,
    walletBalanceInr: 500,
    pricePerMinute: 20,
  });
  assert.equal(underAge.allowed, false);
  assert.equal(underAge.blockedByAge, true);
  assert.equal(underAge.reasonMessage, 'You must be 18 or older to book paid sessions.');

  const lowBalance = getConsultationStartCheck({
    isUnder18: false,
    walletBalanceInr: 10,
    pricePerMinute: 25,
  });
  assert.equal(lowBalance.allowed, false);
  assert.equal(lowBalance.blockedByAge, false);
  assert.equal(lowBalance.hasEnoughBalance, false);
  assert.equal(lowBalance.minBalanceNeededInr, 25);

  const ready = getConsultationStartCheck({
    isUnder18: false,
    walletBalanceInr: 80,
    pricePerMinute: 25,
  });
  assert.equal(ready.allowed, true);
  assert.equal(ready.hasEnoughBalance, true);
  assert.equal(ready.minBalanceNeededInr, 25);
});

test('appendAstrologerReview and applySessionProblemReport update reviews and refund state', () => {
  const nextReviews = appendAstrologerReview({}, 'a1', 'Meera', 5, 'Clear chart reading');
  assert.equal(nextReviews.a1?.length, 1);
  assert.equal(nextReviews.a1?.[0]?.comment, 'Clear chart reading');

  const defaults = getDefaultSession();
  const targetId = defaults.consultations[0]!.id;
  const updated = applySessionProblemReport(
    defaults.consultations,
    targetId,
    'No reply',
    'No answer after connect',
  );
  const target = updated.find((c) => c.id === targetId)!;
  assert.equal(target.refundStatus, 'Under review');
  assert.equal(target.problemReason, 'No reply');
  assert.equal(target.problemDetails, 'No answer after connect');
});

test('evaluateChatNonResponse protects wallet balance at 60s and canAcceptBirthConsent checks both boxes', () => {
  const waiting = evaluateChatNonResponse(45);
  assert.equal(waiting.timedOut, false);
  assert.equal(waiting.chargedInr, 0);

  const timedOut = evaluateChatNonResponse(60);
  assert.equal(timedOut.timedOut, true);
  assert.equal(timedOut.chargedInr, 0);
  assert.equal(
    timedOut.message,
    'The astrologer is not responding. Your balance has not been charged for this time.',
  );

  assert.equal(canAcceptBirthConsent(false, true), false);
  assert.equal(canAcceptBirthConsent(true, false), false);
  assert.equal(canAcceptBirthConsent(true, true), true);
});

test('offline cache parsing, user data export, and analytics hook events work reliably', () => {
  const snapshot = createOfflineContentCache('Today, 10:15 AM');
  const serialized = JSON.stringify(snapshot);
  const parsed = parseOfflineContentCache(serialized);
  assert.equal(parsed.lastUpdatedLabel, 'Today, 10:15 AM');
  assert.ok(parsed.panchang.tithi.length > 0);
  assert.ok(Object.keys(parsed.cachedTodayHoroscopes).length === 12);

  const fallback = parseOfflineContentCache('{bad');
  assert.equal(fallback.lastUpdatedLabel, 'Today, 09:00 AM');

  const exportText = buildUserDataExportText(getDefaultSession());
  assert.ok(exportText.includes('Ask the Stars — Personal Data Export'));
  assert.ok(exportText.includes('Age 18+ Confirmed'));
  assert.ok(exportText.includes('Birth Profiles'));

  analyticsService.logAppOpen();
  analyticsService.logSignupCompleted(true);
  analyticsService.logFirstRecharge(249);
  analyticsService.logChatStarted('a1', 20);
  analyticsService.logChatEnded('a1', 60, 20);
  analyticsService.logRatingSubmitted('a1', 5);
  analyticsService.logRefundRequested('hist_1', 'No reply');

  const names = analyticsService.getRecordedEvents().map((e) => e.name);
  assert.ok(names.includes('app_open'));
  assert.ok(names.includes('signup_completed'));
  assert.ok(names.includes('first_recharge'));
  assert.ok(names.includes('chat_started'));
  assert.ok(names.includes('chat_ended'));
  assert.ok(names.includes('rating_submitted'));
  assert.ok(names.includes('refund_requested'));
});

