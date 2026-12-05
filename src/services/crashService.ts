/**
 * Placeholder crash reporting service matching lib/services/crash_service.dart.
 * Connect Firebase Crashlytics or Sentry SDK here in production.
 */
class WebCrashService {
  recordError(error: unknown, context?: string): void {
    // Future Crashlytics / Sentry integration:
    // Sentry.captureException(error, { extra: { context } });
    if (context) {
      console.error(`[CrashService] ${context}:`, error);
    } else {
      console.error('[CrashService]', error);
    }
  }

  logBreadcrumb(message: string): void {
    // Future Crashlytics breadcrumb log
    void message;
  }
}

export const crashService = new WebCrashService();
