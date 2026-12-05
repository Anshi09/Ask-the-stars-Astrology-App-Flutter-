import 'package:flutter/foundation.dart';

/// ============================================================================
/// ANALYTICS SERVICE HOOKS (Placeholder)
/// Replace print/in-memory logging with Firebase Analytics in production:
///   final FirebaseAnalytics _analytics = FirebaseAnalytics.instance;
///   await _analytics.logEvent(name: name, parameters: params);
/// ============================================================================

class AnalyticsEventRecord {
  final String name;
  final Map<String, Object?> params;
  final DateTime timestamp;

  const AnalyticsEventRecord({
    required this.name,
    required this.params,
    required this.timestamp,
  });
}

class AnalyticsService {
  AnalyticsService._();

  static final AnalyticsService instance = AnalyticsService._();

  final List<AnalyticsEventRecord> _recentEvents = [];

  List<AnalyticsEventRecord> get recentEvents =>
      List.unmodifiable(_recentEvents);

  /// Connect FirebaseAnalytics.instance.logEvent(name: name, parameters: params) here.
  Future<void> logEvent(
    String name, [
    Map<String, Object?> params = const {},
  ]) async {
    _recentEvents.add(
      AnalyticsEventRecord(
        name: name,
        params: Map<String, Object?>.from(params),
        timestamp: DateTime.now(),
      ),
    );
    // Replace with FirebaseAnalytics.instance.logEvent(name: name, parameters: params);
    debugPrint('[AnalyticsPlaceholder] $name $params');
  }

  Future<void> logAppOpen() => logEvent('app_open');

  Future<void> logSignupCompleted({required bool isAdult}) =>
      logEvent('signup_completed', {'is_adult_18_plus': isAdult});

  Future<void> logFirstRecharge({required int amountInr}) =>
      logEvent('first_recharge', {'amount_inr': amountInr});

  Future<void> logChatStarted({
    required String astrologerId,
    required int pricePerMinute,
  }) =>
      logEvent('chat_started', {
        'astrologer_id': astrologerId,
        'price_per_minute': pricePerMinute,
      });

  Future<void> logChatEnded({
    required String astrologerId,
    required int durationSeconds,
    required int amountDeductedInr,
  }) =>
      logEvent('chat_ended', {
        'astrologer_id': astrologerId,
        'duration_seconds': durationSeconds,
        'amount_deducted_inr': amountDeductedInr,
      });

  Future<void> logRatingSubmitted({
    required String astrologerId,
    required int rating,
  }) =>
      logEvent('rating_submitted', {
        'astrologer_id': astrologerId,
        'rating': rating,
      });

  Future<void> logRefundRequested({
    required String consultationId,
    required String reason,
  }) =>
      logEvent('refund_requested', {
        'consultation_id': consultationId,
        'reason': reason,
      });
}
