import 'package:flutter/material.dart';
import '../mock_data.dart';
import '../state/app_controllers.dart';
import '../widgets/cosmic_widgets.dart';

/// Screen shown after entering birth details to confirm Terms & Privacy Policy
/// before generating Kundli and horoscope insights.
class BirthConsentScreen extends StatefulWidget {
  final AppSettingsController settings;
  final String profileName;
  final VoidCallback onAccepted;

  const BirthConsentScreen({
    super.key,
    required this.settings,
    required this.profileName,
    required this.onAccepted,
  });

  @override
  State<BirthConsentScreen> createState() => _BirthConsentScreenState();
}

class _BirthConsentScreenState extends State<BirthConsentScreen> {
  bool _acceptedTerms = false;
  bool _acceptedPrivacy = false;

  void _openDoc(String id) {
    final doc = kLegalDocuments.firstWhere(
      (d) => d.id == id,
      orElse: () => kLegalDocuments.first,
    );
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(doc.title),
        content: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: doc.sections
                .map((s) => Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: Text(s),
                    ))
                .toList(),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Close'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final accent = widget.settings.accentColor;
    final canContinue = _acceptedTerms && _acceptedPrivacy;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Birth Details Consent'),
        backgroundColor: Colors.transparent,
      ),
      body: CelestialBackground(
        settings: widget.settings,
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 520),
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(22),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Icon(Icons.verified_user_outlined, size: 42, color: accent),
                      const SizedBox(height: 14),
                      Text(
                        'Before We Generate ${widget.profileName}\'s Chart',
                        textAlign: TextAlign.center,
                        style: theme.textTheme.titleLarge
                            ?.copyWith(fontWeight: FontWeight.w700),
                      ),
                      const SizedBox(height: 10),
                      Text(
                        'We use your birth details to generate your Kundli and horoscope.',
                        textAlign: TextAlign.center,
                        style: theme.textTheme.bodyMedium,
                      ),
                      const SizedBox(height: 18),
                      CheckboxListTile(
                        value: _acceptedTerms,
                        onChanged: (v) =>
                            setState(() => _acceptedTerms = v ?? false),
                        title: const Text('I agree to the Terms & Conditions'),
                        secondary: TextButton(
                          onPressed: () => _openDoc('terms'),
                          child: const Text('Read'),
                        ),
                        controlAffinity: ListTileControlAffinity.leading,
                      ),
                      CheckboxListTile(
                        value: _acceptedPrivacy,
                        onChanged: (v) =>
                            setState(() => _acceptedPrivacy = v ?? false),
                        title: const Text('I agree to the Privacy Policy'),
                        secondary: TextButton(
                          onPressed: () => _openDoc('privacy'),
                          child: const Text('Read'),
                        ),
                        controlAffinity: ListTileControlAffinity.leading,
                      ),
                      const SizedBox(height: 16),
                      FilledButton(
                        onPressed: canContinue
                            ? () {
                                widget.onAccepted();
                                Navigator.of(context).pop(true);
                              }
                            : null,
                        child: const Text('Continue to Kundli'),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
