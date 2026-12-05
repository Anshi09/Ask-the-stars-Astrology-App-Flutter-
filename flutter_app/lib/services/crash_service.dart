import 'package:flutter/foundation.dart';

/// ============================================================================
/// CRASH REPORTING SERVICE HOOKS (Placeholder)
/// Connect Firebase Crashlytics in production:
///   FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;
///   PlatformDispatcher.instance.onError = (error, stack) {
///     FirebaseCrashlytics.instance.recordError(error, stack, fatal: true);
///     return true;
///   };
/// ============================================================================

class CrashService {
  CrashService._();

  static final CrashService instance = CrashService._();

  /// Connect FirebaseCrashlytics.instance.setCrashlyticsCollectionEnabled(true) here.
  Future<void> initialize() async {
    debugPrint('[CrashServicePlaceholder] Initialized');
  }

  /// Connect FirebaseCrashlytics.instance.recordError(error, stack, fatal: fatal) here.
  Future<void> recordError(
    Object error,
    StackTrace? stack, {
    String reason = '',
    bool fatal = false,
  }) async {
    debugPrint(
      '[CrashServicePlaceholder] fatal=$fatal reason="$reason" error=$error',
    );
  }

  /// Connect FirebaseCrashlytics.instance.recordFlutterError(details) here.
  void recordFlutterError(FlutterErrorDetails details) {
    debugPrint(
      '[CrashServicePlaceholder] FlutterError: ${details.exceptionAsString()}',
    );
  }
}
