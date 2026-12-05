import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';
import '../l10n/app_strings.dart';
import '../mock_data.dart';
import '../state/app_controllers.dart';
import '../widgets/consultation_dialogs.dart';
import '../widgets/cosmic_widgets.dart';
import 'notifications_screen.dart';
import 'welcome_onboarding_screen.dart';

class ProfileScreen extends StatelessWidget {
  final AppSettingsController settings;
  final AppSessionController session;

  const ProfileScreen({
    super.key,
    required this.settings,
    required this.session,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final accent = settings.accentColor;
    final strings = AppStrings.of(session.appLanguage);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 110),
      children: [
        Text(strings.profileTitle,
            style: theme.textTheme.headlineMedium
                ?.copyWith(fontWeight: FontWeight.w700)),
        const SizedBox(height: 12),

        Card(
          child: ListTile(
            leading: CircleAvatar(
              backgroundColor: accent.withValues(alpha: 0.2),
              child: Icon(Icons.person, color: accent),
            ),
            title: Text(session.userName,
                style: theme.textTheme.titleMedium
                    ?.copyWith(fontWeight: FontWeight.w700)),
            subtitle: Text('${session.userPhone} · ${session.profilePhotoLabel}'),
            trailing: Text('₹${session.walletBalanceInr}',
                style: TextStyle(color: accent, fontWeight: FontWeight.w700)),
          ),
        ),
        const SizedBox(height: 12),

        Card(
          child: Column(
            children: [
              ListTile(
                leading: const Icon(Icons.notifications_outlined),
                title: Text(strings.notificationsLabel),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => NotificationsScreen(
                        settings: settings, session: session),
                  ),
                ),
              ),
              ListTile(
                leading: const Icon(Icons.history),
                title: Text(strings.chatHistoryLabel),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => ChatHistoryScreen(
                        settings: settings, session: session),
                  ),
                ),
              ),
              ListTile(
                leading: const Icon(Icons.help_outline),
                title: Text(strings.helpCenterLabel),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => HelpCenterScreen(settings: settings),
                  ),
                ),
              ),
              ListTile(
                leading: const Icon(Icons.manage_accounts_outlined),
                title: Text(strings.accountSettingsLabel),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => AccountSettingsScreen(
                        settings: settings, session: session),
                  ),
                ),
              ),
              ListTile(
                leading: const Icon(Icons.language),
                title: Text(strings.languageLabel),
                trailing: DropdownButton<String>(
                  value: session.appLanguage,
                  underline: const SizedBox.shrink(),
                  items: const [
                    DropdownMenuItem(value: 'English', child: Text('English')),
                    DropdownMenuItem(value: 'Hindi', child: Text('Hindi')),
                    DropdownMenuItem(value: 'Punjabi', child: Text('Punjabi')),
                  ],
                  onChanged: (lang) {
                    if (lang != null) session.setAppLanguage(lang);
                  },
                ),
              ),
              ListTile(
                leading: const Icon(Icons.palette_outlined),
                title: const Text('Themes & Customization'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => ThemeSettingsScreen(settings: settings),
                  ),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),

        // Legal Links (Terms, Privacy, Refund, Disclaimer)
        Card(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 14, 16, 6),
                child: Text(strings.legalPagesLabel,
                    style: theme.textTheme.titleSmall
                        ?.copyWith(fontWeight: FontWeight.w700)),
              ),
              ...kLegalDocuments.map((doc) => ListTile(
                    leading: const Icon(Icons.description_outlined),
                    title: Text(doc.title),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => LegalDocumentScreen(
                            doc: doc, settings: settings),
                      ),
                    ),
                  )),
            ],
          ),
        ),
        const SizedBox(height: 12),

        ListTile(
          leading: const Icon(Icons.logout, color: Colors.redAccent),
          title: Text(strings.logoutLabel,
              style: const TextStyle(color: Colors.redAccent)),
          onTap: () {
            Navigator.of(context).pushAndRemoveUntil(
              MaterialPageRoute(
                builder: (_) => WelcomeOnboardingScreen(
                    settings: settings, session: session),
              ),
              (_) => false,
            );
          },
        ),
      ],
    );
  }
}

class ChatHistoryScreen extends StatefulWidget {
  final AppSettingsController settings;
  final AppSessionController session;

  const ChatHistoryScreen({
    super.key,
    required this.settings,
    required this.session,
  });

  @override
  State<ChatHistoryScreen> createState() => _ChatHistoryScreenState();
}

class _ChatHistoryScreenState extends State<ChatHistoryScreen> {
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final items = widget.session.consultations
        .where((c) =>
            c.astrologerName.toLowerCase().contains(_query.trim().toLowerCase()))
        .toList();

    return Scaffold(
      appBar: AppBar(
          title: const Text('Chat History'), backgroundColor: Colors.transparent),
      body: CelestialBackground(
        settings: widget.settings,
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.all(16),
              child: TextField(
                onChanged: (v) => setState(() => _query = v),
                decoration: const InputDecoration(
                  hintText: 'Search by astrologer name...',
                  prefixIcon: Icon(Icons.search),
                ),
              ),
            ),
            Expanded(
              child: ListView.builder(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: items.length,
                itemBuilder: (context, idx) {
                  final record = items[idx];
                  return Card(
                    child: ListTile(
                      title: Text(record.astrologerName),
                      subtitle: Text('${record.channel} · ${record.dateLabel}'),
                      trailing: Text('₹${record.amountDeductedInr}'),
                      onTap: () => Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (_) => SessionSummaryScreen(
                            record: record,
                            settings: widget.settings,
                            session: widget.session,
                          ),
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class SessionSummaryScreen extends StatelessWidget {
  final ConsultationRecord record;
  final AppSettingsController settings;
  final AppSessionController session;

  const SessionSummaryScreen({
    super.key,
    required this.record,
    required this.settings,
    required this.session,
  });

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: session,
      builder: (context, _) {
        final current = session.consultations.firstWhere(
          (c) => c.id == record.id,
          orElse: () => record,
        );
        final mins = (current.durationSeconds / 60).ceil();
        final summaryText = '''Ask the Stars — Consultation Summary
Astrologer: ${current.astrologerName}
Type: ${current.channel}
Date: ${current.dateLabel}
Duration: $mins min (${current.durationSeconds}s)
Amount: ₹${current.amountDeductedInr}
Rating: ${current.ratingGiven ?? 'Not rated'}/5
${current.ratingComment != null ? 'Feedback: ${current.ratingComment}\n' : ''}Refund status: ${current.refundStatus}''';

        return Scaffold(
          appBar: AppBar(
              title: const Text('Session Summary'),
              backgroundColor: Colors.transparent),
          body: CelestialBackground(
            settings: settings,
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(summaryText),
                      const SizedBox(height: 12),
                      Chip(
                        label: Text('Refund status: ${current.refundStatus}'),
                      ),
                      const SizedBox(height: 16),
                      FilledButton.icon(
                        onPressed: () {
                          Share.share(summaryText,
                              subject: 'Ask the Stars Consultation Summary');
                        },
                        icon: const Icon(Icons.download_outlined),
                        label: const Text('Download Summary (.txt / Share)'),
                      ),
                      const SizedBox(height: 10),
                      OutlinedButton.icon(
                        onPressed: () => showSessionProblemReportDialog(
                          context: context,
                          record: current,
                          session: session,
                        ),
                        icon: const Icon(Icons.flag_outlined),
                        label: const Text('Report a problem with this session'),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

class AccountSettingsScreen extends StatefulWidget {
  final AppSettingsController settings;
  final AppSessionController session;

  const AccountSettingsScreen({
    super.key,
    required this.settings,
    required this.session,
  });

  @override
  State<AccountSettingsScreen> createState() => _AccountSettingsScreenState();
}

class _AccountSettingsScreenState extends State<AccountSettingsScreen> {
  Future<void> _confirmDoubleDelete() async {
    final first = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Delete my account? (1 of 2)'),
        content: const Text(
            'Are you sure you want to request deletion of your Ask the Stars account?'),
        actions: [
          TextButton(
              onPressed: () => Navigator.of(ctx).pop(false),
              child: const Text('Cancel')),
          FilledButton(
              onPressed: () => Navigator.of(ctx).pop(true),
              child: const Text('Continue')),
        ],
      ),
    );
    if (first != true || !mounted) return;

    final second = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Final Confirmation (2 of 2)'),
        content: const Text(
            'Confirming submits your permanent account deletion request.'),
        actions: [
          TextButton(
              onPressed: () => Navigator.of(ctx).pop(false),
              child: const Text('Keep Account')),
          FilledButton(
              onPressed: () => Navigator.of(ctx).pop(true),
              child: const Text('Delete Account')),
        ],
      ),
    );
    if (second == true) {
      widget.session.requestAccountDeletion();
      setState(() {});
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
          title: const Text('Account Settings'),
          backgroundColor: Colors.transparent),
      body: CelestialBackground(
        settings: widget.settings,
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Phone: ${widget.session.userPhone}'),
                  Text('Email: ${widget.session.userEmail}'),
                  Text(
                    'Age verification: ${widget.session.isUnder18 ? 'Under 18 (Paid sessions blocked)' : '18+ confirmed'}',
                  ),
                  const SizedBox(height: 18),
                  OutlinedButton.icon(
                    onPressed: () {
                      final exportText = widget.session.buildUserDataExportText();
                      Share.share(
                        exportText,
                        subject: 'Ask the Stars — My Data Export',
                      );
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('Personal data export prepared.'),
                        ),
                      );
                    },
                    icon: const Icon(Icons.download_outlined),
                    label: const Text('Download my data'),
                  ),
                  const SizedBox(height: 12),
                  if (widget.session.accountDeletionRequested)
                    const Text('Deletion requested',
                        style: TextStyle(
                            color: Colors.redAccent,
                            fontWeight: FontWeight.bold))
                  else
                    FilledButton(
                      onPressed: _confirmDoubleDelete,
                      child: const Text('Delete my account'),
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class HelpCenterScreen extends StatefulWidget {
  final AppSettingsController settings;

  const HelpCenterScreen({super.key, required this.settings});

  @override
  State<HelpCenterScreen> createState() => _HelpCenterScreenState();
}

class _HelpCenterScreenState extends State<HelpCenterScreen> {
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _msgCtrl = TextEditingController();

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _msgCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
          title: const Text('Help & Support'),
          backgroundColor: Colors.transparent),
      body: CelestialBackground(
        settings: widget.settings,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            ...kHelpFaqs.map((faq) => Card(
                  child: ExpansionTile(
                    title: Text(faq.question),
                    children: [
                      Padding(
                        padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                        child: Text(faq.answer),
                      ),
                    ],
                  ),
                )),
            const SizedBox(height: 16),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text('Contact Support',
                        style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: 10),
                    TextField(
                        controller: _nameCtrl,
                        decoration: const InputDecoration(labelText: 'Name')),
                    const SizedBox(height: 10),
                    TextField(
                        controller: _emailCtrl,
                        decoration: const InputDecoration(labelText: 'Email')),
                    const SizedBox(height: 10),
                    TextField(
                        controller: _msgCtrl,
                        maxLines: 3,
                        decoration: const InputDecoration(labelText: 'Message')),
                    const SizedBox(height: 12),
                    FilledButton(
                      onPressed: () {
                        _msgCtrl.clear();
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                              content: Text('Support message sent (sample).')),
                        );
                      },
                      child: const Text('Send'),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class LegalDocumentScreen extends StatelessWidget {
  final LegalDocument doc;
  final AppSettingsController settings;

  const LegalDocumentScreen({
    super.key,
    required this.doc,
    required this.settings,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(doc.title), backgroundColor: Colors.transparent),
      body: CelestialBackground(
        settings: settings,
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: doc.sections
              .map((s) => Padding(
                    padding: const EdgeInsets.only(bottom: 14),
                    child: Text(s, style: Theme.of(context).textTheme.bodyLarge),
                  ))
              .toList(),
        ),
      ),
    );
  }
}

class ThemeSettingsScreen extends StatelessWidget {
  final AppSettingsController settings;

  const ThemeSettingsScreen({super.key, required this.settings});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
          title: const Text('Themes & Customization'),
          backgroundColor: Colors.transparent),
      body: CelestialBackground(
        settings: settings,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            ...kThemePresets.values.map((preset) => Card(
                  child: ListTile(
                    title: Text(preset.name),
                    subtitle: Text(preset.tagline),
                    trailing: settings.themePreset == preset.id
                        ? const Icon(Icons.check_circle)
                        : null,
                    onTap: () => settings.setThemePreset(preset.id),
                  ),
                )),
            const SizedBox(height: 12),
            SwitchListTile(
              title: const Text('Dark Mode'),
              value: settings.isDarkMode,
              onChanged: settings.toggleDarkMode,
            ),
            Wrap(
              spacing: 10,
              children: kAccentPalette
                  .map((c) => GestureDetector(
                        onTap: () => settings.setAccentColor(c),
                        child: CircleAvatar(backgroundColor: c, radius: 18),
                      ))
                  .toList(),
            ),
            const SizedBox(height: 12),
            SegmentedButton<AppFontStyle>(
              segments: const [
                ButtonSegment(value: AppFontStyle.modern, label: Text('Modern')),
                ButtonSegment(value: AppFontStyle.classic, label: Text('Classic')),
                ButtonSegment(value: AppFontStyle.elegant, label: Text('Elegant')),
              ],
              selected: {settings.fontStyle},
              onSelectionChanged: (v) => settings.setFontStyle(v.first),
            ),
          ],
        ),
      ),
    );
  }
}
