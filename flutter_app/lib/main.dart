import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'screens/global_error_screen.dart';
import 'screens/welcome_onboarding_screen.dart';
import 'services/analytics_service.dart';
import 'services/crash_service.dart';
import 'state/app_controllers.dart';

/// ============================================================================
/// ASK THE STARS — Entry Point (Modular Flutter Architecture)
/// Screens live in lib/screens/, shared widgets in lib/widgets/,
/// services in lib/services/, state controllers in lib/state/,
/// localized strings in lib/l10n/, and sample data in lib/mock_data.dart.
/// ============================================================================

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await CrashService.instance.initialize();

  FlutterError.onError = (details) {
    CrashService.instance.recordFlutterError(details);
  };
  PlatformDispatcher.instance.onError = (error, stack) {
    CrashService.instance.recordError(error, stack, fatal: true);
    return true;
  };

  final prefs = await SharedPreferences.getInstance();
  final settingsController = AppSettingsController(prefs);
  final notificationService = NotificationService();
  await notificationService.initializePlaceholder();
  final sessionController = AppSessionController(
    prefs,
    notificationsService: notificationService,
  );

  await AnalyticsService.instance.logAppOpen();

  runApp(
    AskTheStarsApp(
      settingsController: settingsController,
      sessionController: sessionController,
    ),
  );
}

class AskTheStarsApp extends StatefulWidget {
  final AppSettingsController settingsController;
  final AppSessionController sessionController;

  const AskTheStarsApp({
    super.key,
    required this.settingsController,
    required this.sessionController,
  });

  @override
  State<AskTheStarsApp> createState() => _AskTheStarsAppState();
}

class _AskTheStarsAppState extends State<AskTheStarsApp> {
  int _recoveryNonce = 0;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: Listenable.merge(
        [widget.settingsController, widget.sessionController],
      ),
      builder: (context, _) {
        return MaterialApp(
          key: ValueKey(_recoveryNonce),
          title: 'Ask the Stars',
          debugShowCheckedModeBanner: false,
          theme: widget.settingsController.buildThemeData(),
          builder: (context, child) {
            ErrorWidget.builder = (details) {
              CrashService.instance.recordFlutterError(details);
              return GlobalErrorScreen(
                onRetry: () => setState(() => _recoveryNonce++),
              );
            };
            return child ?? const SizedBox.shrink();
          },
          home: WelcomeOnboardingScreen(
            settings: widget.settingsController,
            session: widget.sessionController,
          ),
        );
      },
    );
  }
}
