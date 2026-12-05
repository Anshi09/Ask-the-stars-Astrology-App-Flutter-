export type AnalyticsEventName =
  | 'app_open'
  | 'signup_completed'
  | 'first_recharge'
  | 'chat_started'
  | 'chat_ended'
  | 'rating_submitted'
  | 'refund_requested';

export type AnalyticsParams = Record<string, string | number | boolean>;

export interface AnalyticsRecord {
  name: AnalyticsEventName;
  params: AnalyticsParams;
  timestampIso: string;
}

/**
 * Sample analytics hook service matching lib/services/analytics_service.dart.
 * Connect Firebase Analytics (e.g., firebase/analytics logEvent) here in production.
 */
class WebAnalyticsService {
  private readonly history: AnalyticsRecord[] = [];

  logEvent(name: AnalyticsEventName, params: AnalyticsParams = {}): void {
    // Future Firebase Analytics hook:
    // firebaseAnalytics.logEvent(name, params);
    this.history.push({
      name,
      params,
      timestampIso: new Date().toISOString(),
    });
  }

  getRecordedEvents(): ReadonlyArray<AnalyticsRecord> {
    return this.history;
  }

  logAppOpen(): void {
    this.logEvent('app_open', { platform: 'web_preview' });
  }

  logSignupCompleted(isAdult: boolean): void {
    this.logEvent('signup_completed', { is_adult: isAdult });
  }

  logFirstRecharge(amountInr: number): void {
    this.logEvent('first_recharge', { amount_inr: amountInr, currency: 'INR' });
  }

  logChatStarted(astrologerId: string, pricePerMin: number): void {
    this.logEvent('chat_started', {
      astrologer_id: astrologerId,
      price_per_minute: pricePerMin,
    });
  }

  logChatEnded(astrologerId: string, durationSeconds: number, amountDeductedInr: number): void {
    this.logEvent('chat_ended', {
      astrologer_id: astrologerId,
      duration_seconds: durationSeconds,
      amount_deducted_inr: amountDeductedInr,
    });
  }

  logRatingSubmitted(astrologerId: string, rating: number): void {
    this.logEvent('rating_submitted', {
      astrologer_id: astrologerId,
      rating,
    });
  }

  logRefundRequested(consultationId: string, reason: string): void {
    this.logEvent('refund_requested', {
      consultation_id: consultationId,
      reason,
    });
  }
}

export const analyticsService = new WebAnalyticsService();
