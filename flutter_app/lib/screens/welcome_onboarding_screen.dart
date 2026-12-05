import 'package:flutter/material.dart';
import '../mock_data.dart';
import '../state/app_controllers.dart';
import '../widgets/cosmic_widgets.dart';
import 'main_shell_screen.dart';

class WelcomeOnboardingScreen extends StatefulWidget {
  final AppSettingsController settings;
  final AppSessionController session;

  const WelcomeOnboardingScreen({
    super.key,
    required this.settings,
    required this.session,
  });

  @override
  State<WelcomeOnboardingScreen> createState() =>
      _WelcomeOnboardingScreenState();
}

enum _OnboardingStage { welcome, slides, quiz, otp }

class _WelcomeOnboardingScreenState extends State<WelcomeOnboardingScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _entranceController;
  late final Animation<double> _fadeAnimation;
  late final Animation<Offset> _slideAnimation;

  _OnboardingStage _stage = _OnboardingStage.welcome;
  int _slideIndex = 0;
  final Set<String> _selectedInterests = {'Career', 'Love'};
  late final TextEditingController _nameController;
  late final TextEditingController _phoneController;
  final TextEditingController _otpController =
      TextEditingController(text: '1234');
  bool _otpSent = false;
  bool _isUnder18 = false;
  String _photoLabel = 'Solar Crest (Sample)';
  bool _isPressed = false;

  @override
  void initState() {
    super.initState();
    _entranceController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 950),
    )..forward();
    _fadeAnimation = CurvedAnimation(
      parent: _entranceController,
      curve: Curves.easeOutCubic,
    );
    _slideAnimation = Tween<Offset>(
      begin: const Offset(0, 0.08),
      end: Offset.zero,
    ).animate(_fadeAnimation);

    _nameController = TextEditingController(text: widget.session.userName);
    _phoneController = TextEditingController(text: widget.session.userPhone);
    _isUnder18 = widget.session.isUnder18;
    _selectedInterests
      ..clear()
      ..addAll(widget.session.guidanceInterests);
  }

  @override
  void dispose() {
    _entranceController.dispose();
    _nameController.dispose();
    _phoneController.dispose();
    _otpController.dispose();
    super.dispose();
  }

  void _enterMainShell() {
    widget.session.completeOnboarding(
      interests: _selectedInterests.toList(),
      phone: _phoneController.text,
      name: _nameController.text,
      photoLabel: _photoLabel,
      isUnder18: _isUnder18,
    );
    Navigator.of(context).pushReplacement(
      PageRouteBuilder(
        transitionDuration: const Duration(milliseconds: 480),
        pageBuilder: (_, animation, __) => FadeTransition(
          opacity: animation,
          child: MainShellScreen(
            settings: widget.settings,
            session: widget.session,
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final accent = widget.settings.accentColor;

    return Scaffold(
      body: CelestialBackground(
        settings: widget.settings,
        child: SafeArea(
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 520),
              child: Padding(
                padding:
                    const EdgeInsets.symmetric(horizontal: 24, vertical: 20),
                child: _stage == _OnboardingStage.welcome
                    ? _buildWelcomeStage(theme, accent)
                    : _buildWizardCard(theme, accent),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildWelcomeStage(ThemeData theme, Color accent) {
    return FadeTransition(
      opacity: _fadeAnimation,
      child: SlideTransition(
        position: _slideAnimation,
        child: Column(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const SizedBox(height: 8),
            Column(
              children: [
                AnimatedZodiacWheel3D(
                  accentColor: accent,
                  isDarkMode: widget.settings.isDarkMode,
                  size: 230,
                ),
                const SizedBox(height: 36),
                Text(
                  'Ask the Stars',
                  textAlign: TextAlign.center,
                  style: theme.textTheme.displayMedium?.copyWith(
                    fontWeight: FontWeight.w700,
                    letterSpacing: 0.4,
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  'Your questions, answered by the stars.',
                  textAlign: TextAlign.center,
                  style: theme.textTheme.titleMedium?.copyWith(
                    color: theme.colorScheme.onSurface.withValues(alpha: 0.78),
                  ),
                ),
              ],
            ),
            GestureDetector(
              onTapDown: (_) => setState(() => _isPressed = true),
              onTapUp: (_) {
                setState(() {
                  _isPressed = false;
                  _stage = _OnboardingStage.slides;
                });
              },
              onTapCancel: () => setState(() => _isPressed = false),
              child: AnimatedScale(
                scale: _isPressed ? 0.95 : 1.0,
                duration: const Duration(milliseconds: 130),
                child: Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(18),
                    gradient: LinearGradient(
                      colors: [
                        accent.withValues(alpha: 0.25),
                        accent.withValues(alpha: 0.12),
                      ],
                    ),
                    border: Border.all(color: accent, width: 1.6),
                    boxShadow: [
                      BoxShadow(
                        color: accent.withValues(alpha: 0.35),
                        blurRadius: 22,
                        spreadRadius: 1,
                      ),
                    ],
                  ),
                  child: Center(
                    child: Text(
                      'Get Started',
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w700,
                        letterSpacing: 0.6,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildWizardCard(ThemeData theme, Color accent) {
    return Card(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(22),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  _stage == _OnboardingStage.slides
                      ? 'Intro (${_slideIndex + 1}/${kIntroSlides.length})'
                      : _stage == _OnboardingStage.quiz
                          ? 'Guidance Quiz'
                          : 'Phone OTP & Age Check',
                  style: theme.textTheme.labelLarge
                      ?.copyWith(color: accent, fontWeight: FontWeight.w700),
                ),
                TextButton(
                  onPressed: _enterMainShell,
                  child: const Text('Skip'),
                ),
              ],
            ),
            const SizedBox(height: 16),
            if (_stage == _OnboardingStage.slides) ...[
              Icon(Icons.auto_awesome, size: 48, color: accent),
              const SizedBox(height: 16),
              Text(
                kIntroSlides[_slideIndex].title,
                textAlign: TextAlign.center,
                style: theme.textTheme.headlineSmall
                    ?.copyWith(fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 8),
              Text(
                kIntroSlides[_slideIndex].subtitle,
                textAlign: TextAlign.center,
                style: theme.textTheme.bodyMedium,
              ),
              const SizedBox(height: 24),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  OutlinedButton(
                    onPressed: () {
                      setState(() {
                        if (_slideIndex == 0) {
                          _stage = _OnboardingStage.welcome;
                        } else {
                          _slideIndex--;
                        }
                      });
                    },
                    child: const Text('Back'),
                  ),
                  FilledButton(
                    onPressed: () {
                      setState(() {
                        if (_slideIndex < kIntroSlides.length - 1) {
                          _slideIndex++;
                        } else {
                          _stage = _OnboardingStage.quiz;
                        }
                      });
                    },
                    child: Text(
                      _slideIndex < kIntroSlides.length - 1
                          ? 'Next'
                          : 'Continue',
                    ),
                  ),
                ],
              ),
            ] else if (_stage == _OnboardingStage.quiz) ...[
              Text(
                'What would you like guidance on?',
                style: theme.textTheme.headlineSmall
                    ?.copyWith(fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 6),
              Text(
                'We prioritize Home screen astrologers based on your selected interests.',
                style: theme.textTheme.bodySmall,
              ),
              const SizedBox(height: 16),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: kGuidanceInterests.map((topic) {
                  final selected = _selectedInterests.contains(topic);
                  return FilterChip(
                    label: Text(topic),
                    selected: selected,
                    onSelected: (val) {
                      setState(() {
                        if (val) {
                          _selectedInterests.add(topic);
                        } else {
                          _selectedInterests.remove(topic);
                        }
                      });
                    },
                  );
                }).toList(),
              ),
              const SizedBox(height: 24),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  OutlinedButton(
                    onPressed: () =>
                        setState(() => _stage = _OnboardingStage.slides),
                    child: const Text('Back'),
                  ),
                  FilledButton(
                    onPressed: () =>
                        setState(() => _stage = _OnboardingStage.otp),
                    child: const Text('Save & Continue'),
                  ),
                ],
              ),
            ] else ...[
              Text(
                'Mock Phone OTP & Profile Photo',
                style: theme.textTheme.titleLarge
                    ?.copyWith(fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _nameController,
                decoration: const InputDecoration(labelText: 'Full Name'),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: _phoneController,
                keyboardType: TextInputType.phone,
                decoration:
                    const InputDecoration(labelText: 'Phone Number (Mock)'),
              ),
              if (_otpSent) ...[
                const SizedBox(height: 12),
                TextField(
                  controller: _otpController,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(
                    labelText: 'Sample OTP Code (Use 1234)',
                  ),
                ),
              ],
              const SizedBox(height: 14),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(14),
                  color: accent.withValues(alpha: 0.12),
                  border: Border.all(color: accent.withValues(alpha: 0.3)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'You must be 18 or older to book paid sessions.',
                      style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      children: [
                        ChoiceChip(
                          label: const Text('I am 18 or older'),
                          selected: !_isUnder18,
                          onSelected: (_) => setState(() => _isUnder18 = false),
                        ),
                        ChoiceChip(
                          label: const Text('I am under 18'),
                          selected: _isUnder18,
                          onSelected: (_) => setState(() => _isUnder18 = true),
                        ),
                      ],
                    ),
                    if (_isUnder18) ...[
                      const SizedBox(height: 6),
                      const Text(
                        'Paid consultations, wallet packs, and bookings will be locked; free Horoscope, Panchang, and Kundli remain available.',
                        style: TextStyle(fontSize: 12, color: Colors.amber),
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 12),
              ListTile(
                contentPadding: EdgeInsets.zero,
                leading: CircleAvatar(
                  backgroundColor: accent.withValues(alpha: 0.2),
                  child: Icon(Icons.camera_alt_outlined, color: accent),
                ),
                title: const Text('Profile Photo Placeholder'),
                subtitle: Text(_photoLabel),
                trailing: TextButton(
                  onPressed: () {
                    setState(() => _photoLabel = 'Celestial Portrait Selected');
                  },
                  child: const Text('Upload'),
                ),
              ),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  OutlinedButton(
                    onPressed: () =>
                        setState(() => _stage = _OnboardingStage.quiz),
                    child: const Text('Back'),
                  ),
                  FilledButton(
                    onPressed: () {
                      if (!_otpSent) {
                        setState(() => _otpSent = true);
                      } else {
                        _enterMainShell();
                      }
                    },
                    child: Text(_otpSent ? 'Verify & Enter' : 'Send Sample OTP'),
                  ),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }
}
