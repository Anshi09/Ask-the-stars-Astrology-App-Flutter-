import 'package:flutter/material.dart';
import '../l10n/app_strings.dart';
import '../state/app_controllers.dart';
import '../widgets/cosmic_widgets.dart';
import 'astrologers_screen.dart';
import 'home_screen.dart';
import 'kundli_screen.dart';
import 'profile_screen.dart';
import 'wallet_screen.dart';

class MainShellScreen extends StatefulWidget {
  final AppSettingsController settings;
  final AppSessionController session;

  const MainShellScreen({
    super.key,
    required this.settings,
    required this.session,
  });

  @override
  State<MainShellScreen> createState() => _MainShellScreenState();
}

class _MainShellScreenState extends State<MainShellScreen> {
  int _currentIndex = 0;

  void _switchTab(int index) {
    setState(() => _currentIndex = index);
  }

  @override
  Widget build(BuildContext context) {
    final strings = AppStrings.of(widget.session.appLanguage);
    final tabs = [
      HomeScreen(
        settings: widget.settings,
        session: widget.session,
        onOpenAstrologers: () => _switchTab(1),
      ),
      AstrologersScreen(
        settings: widget.settings,
        session: widget.session,
        onOpenWallet: () => _switchTab(3),
      ),
      KundliScreen(settings: widget.settings, session: widget.session),
      WalletScreen(settings: widget.settings, session: widget.session),
      ProfileScreen(settings: widget.settings, session: widget.session),
    ];

    return Scaffold(
      extendBody: true,
      body: CelestialBackground(
        settings: widget.settings,
        child: SafeArea(
          bottom: false,
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 1080),
              child: IndexedStack(index: _currentIndex, children: tabs),
            ),
          ),
        ),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        backgroundColor: widget.settings.cardSurface.withValues(alpha: 0.94),
        indicatorColor: widget.settings.accentColor.withValues(alpha: 0.22),
        onDestinationSelected: _switchTab,
        destinations: [
          NavigationDestination(
            icon: const Icon(Icons.auto_awesome_outlined),
            selectedIcon: const Icon(Icons.auto_awesome),
            label: strings.navHome,
          ),
          NavigationDestination(
            icon: const Icon(Icons.people_outline),
            selectedIcon: const Icon(Icons.people),
            label: strings.navAstrologers,
          ),
          NavigationDestination(
            icon: const Icon(Icons.grid_view_outlined),
            selectedIcon: const Icon(Icons.grid_view_rounded),
            label: strings.navKundli,
          ),
          NavigationDestination(
            icon: const Icon(Icons.account_balance_wallet_outlined),
            selectedIcon: const Icon(Icons.account_balance_wallet),
            label: strings.navWallet,
          ),
          NavigationDestination(
            icon: const Icon(Icons.person_outline),
            selectedIcon: const Icon(Icons.person),
            label: strings.navProfile,
          ),
        ],
      ),
    );
  }
}
