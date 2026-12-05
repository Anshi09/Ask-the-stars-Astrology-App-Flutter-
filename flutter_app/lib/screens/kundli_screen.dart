import 'package:flutter/material.dart';
import '../mock_data.dart';
import '../state/app_controllers.dart';
import '../widgets/cosmic_widgets.dart';
import 'consent_screen.dart';

class KundliScreen extends StatefulWidget {
  final AppSettingsController settings;
  final AppSessionController session;

  const KundliScreen({
    super.key,
    required this.settings,
    required this.session,
  });

  @override
  State<KundliScreen> createState() => _KundliScreenState();
}

class _KundliScreenState extends State<KundliScreen> {
  int _subTabIndex = 0; // 0: Chart, 1: Dasha, 2: Dosha, 3: Gun Milan
  late String _milanProfileAId;
  late String _milanProfileBId;

  @override
  void initState() {
    super.initState();
    final profiles = widget.session.birthProfiles;
    _milanProfileAId = profiles.first.id;
    _milanProfileBId = profiles.length > 1 ? profiles[1].id : profiles.first.id;
  }

  Future<void> _showAddProfileDialog({BirthProfile? existing}) async {
    String relation = existing?.relation ?? kBirthRelationOptions.first;
    final nameCtrl = TextEditingController(text: existing?.name ?? '');
    final dateCtrl = TextEditingController(text: existing?.birthDate ?? '1998-04-10');
    final timeCtrl = TextEditingController(text: existing?.birthTime ?? '10:30');
    final placeCtrl = TextEditingController(text: existing?.birthPlace ?? '');

    BirthProfile? pendingProfile;

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: Text(existing == null ? 'Add Birth Profile' : 'Update Birth Details'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                DropdownButtonFormField<String>(
                  value: relation,
                  decoration: const InputDecoration(labelText: 'Relation'),
                  items: kBirthRelationOptions
                      .map((r) => DropdownMenuItem(value: r, child: Text(r)))
                      .toList(),
                  onChanged: (v) => setDialogState(() => relation = v ?? 'Self'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: nameCtrl,
                  decoration: const InputDecoration(labelText: 'Full Name'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: dateCtrl,
                  decoration: const InputDecoration(labelText: 'Date (YYYY-MM-DD)'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: timeCtrl,
                  decoration: const InputDecoration(labelText: 'Time (HH:MM)'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: placeCtrl,
                  decoration: const InputDecoration(labelText: 'Birth Place'),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(ctx).pop(),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () {
                if (nameCtrl.text.trim().isEmpty ||
                    placeCtrl.text.trim().isEmpty) {
                  return;
                }
                pendingProfile = BirthProfile(
                  id: existing?.id ?? 'bp_${DateTime.now().millisecondsSinceEpoch}',
                  relation: relation,
                  name: nameCtrl.text.trim(),
                  birthDate: dateCtrl.text.trim(),
                  birthTime: timeCtrl.text.trim(),
                  birthPlace: placeCtrl.text.trim(),
                );
                Navigator.of(ctx).pop();
              },
              child: const Text('Continue'),
            ),
          ],
        ),
      ),
    );

    nameCtrl.dispose();
    dateCtrl.dispose();
    timeCtrl.dispose();
    placeCtrl.dispose();

    final profileToSave = pendingProfile;
    if (profileToSave == null || !mounted) return;

    if (!widget.session.birthConsentAccepted) {
      await Navigator.of(context).push<bool>(
        MaterialPageRoute(
          builder: (_) => BirthConsentScreen(
            settings: widget.settings,
            profileName: profileToSave.name,
            onAccepted: () {
              widget.session.acceptBirthConsent();
              widget.session.addOrUpdateBirthProfile(profileToSave);
            },
          ),
        ),
      );
    } else {
      widget.session.addOrUpdateBirthProfile(profileToSave);
    }
    if (mounted) setState(() {});
  }

  int _gunMilanScore(BirthProfile a, BirthProfile b) {
    final seedA = (a.name + a.birthDate + a.birthPlace)
        .codeUnits
        .fold(0, (sum, c) => sum + c);
    final seedB = (b.name + b.birthDate + b.birthPlace)
        .codeUnits
        .fold(0, (sum, c) => sum + c);
    return 18 + ((seedA + seedB) % 16);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final accent = widget.settings.accentColor;
    final profiles = widget.session.birthProfiles;
    final active = widget.session.activeBirthProfile;
    final seed = active.name.codeUnits.fold(0, (s, c) => s + c);
    final lagna = kZodiacSigns[seed % 12];
    final moon = kZodiacSigns[(seed + 4) % 12];

    final houseLabels = [
      '1: Asc (${lagna.name.substring(0, 3)})',
      '2: Rahu',
      '3: Mars',
      '4: Moon',
      '5',
      '6: Mercury',
      '7: Venus',
      '8: Ketu',
      '9: Jupiter',
      '10: Sun',
      '11: Saturn',
      '12',
    ];

    final milanA = profiles.firstWhere((p) => p.id == _milanProfileAId,
        orElse: () => profiles.first);
    final milanB = profiles.firstWhere((p) => p.id == _milanProfileBId,
        orElse: () => profiles.last);
    final score = _gunMilanScore(milanA, milanB);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 110),
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Kundli & Gun Milan',
                style: theme.textTheme.headlineMedium
                    ?.copyWith(fontWeight: FontWeight.w700)),
            FilledButton.icon(
              onPressed: _showAddProfileDialog,
              icon: const Icon(Icons.add, size: 16),
              label: const Text('Add Profile'),
            ),
          ],
        ),
        const SizedBox(height: 12),

        // Multiple Birth Profiles Switcher
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: profiles
                .map((p) => Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: ChoiceChip(
                        label: Text('${p.name} (${p.relation})'),
                        selected: p.id == active.id,
                        onSelected: (_) =>
                            widget.session.selectBirthProfile(p.id),
                      ),
                    ))
                .toList(),
          ),
        ),
        const SizedBox(height: 14),

        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(active.name,
                          style: theme.textTheme.titleLarge
                              ?.copyWith(fontWeight: FontWeight.w700)),
                    ),
                    TextButton.icon(
                      onPressed: () => _showAddProfileDialog(existing: active),
                      icon: const Icon(Icons.edit_outlined, size: 16),
                      label: const Text('Edit'),
                    ),
                  ],
                ),
                Text(
                    '${active.relation} · ${active.birthDate} ${active.birthTime} · ${active.birthPlace}'),
                Text('Lagna: ${lagna.name} · Moon: ${moon.name}',
                    style: TextStyle(color: accent, fontWeight: FontWeight.w600)),
                if (!widget.session.birthConsentAccepted) ...[
                  const SizedBox(height: 12),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: accent.withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: accent.withValues(alpha: 0.4)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'We use your birth details to generate your Kundli and horoscope.',
                          style: TextStyle(fontSize: 12),
                        ),
                        const SizedBox(height: 8),
                        FilledButton.tonal(
                          onPressed: () async {
                            await Navigator.of(context).push<bool>(
                              MaterialPageRoute(
                                builder: (_) => BirthConsentScreen(
                                  settings: widget.settings,
                                  profileName: active.name,
                                  onAccepted: widget.session.acceptBirthConsent,
                                ),
                              ),
                            );
                            if (mounted) setState(() {});
                          },
                          child: const Text('Confirm Terms & Privacy Policy'),
                        ),
                      ],
                    ),
                  ),
                ],
                const SizedBox(height: 14),
                SegmentedButton<int>(
                  segments: const [
                    ButtonSegment(value: 0, label: Text('Chart')),
                    ButtonSegment(value: 1, label: Text('Dasha')),
                    ButtonSegment(value: 2, label: Text('Dosha')),
                    ButtonSegment(value: 3, label: Text('Gun Milan')),
                  ],
                  selected: {_subTabIndex},
                  onSelectionChanged: (v) =>
                      setState(() => _subTabIndex = v.first),
                ),
                const SizedBox(height: 18),
                if (_subTabIndex == 0)
                  Center(
                    child: SizedBox(
                      width: 260,
                      height: 260,
                      child: CustomPaint(
                        painter: KundliChartPainter(
                          accentColor: accent,
                          isDarkMode: widget.settings.isDarkMode,
                          houseLabels: houseLabels,
                        ),
                      ),
                    ),
                  )
                else if (_subTabIndex == 1)
                  const Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('• Mahadasha: Jupiter (Guru) — supports learning and growth.'),
                      SizedBox(height: 8),
                      Text('• Antardasha: Saturn (Shani) — rewards disciplined effort.'),
                    ],
                  )
                else if (_subTabIndex == 2)
                  const Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('• Manglik Check: Low intensity (sample placement).'),
                      SizedBox(height: 8),
                      Text('• Kaal Sarp Check: Not formed in this chart.'),
                    ],
                  )
                else ...[
                  DropdownButtonFormField<String>(
                    value: milanA.id,
                    decoration: const InputDecoration(labelText: 'First Profile'),
                    items: profiles
                        .map((p) => DropdownMenuItem(
                            value: p.id, child: Text('${p.name} (${p.relation})')))
                        .toList(),
                    onChanged: (v) {
                      if (v != null) setState(() => _milanProfileAId = v);
                    },
                  ),
                  const SizedBox(height: 10),
                  DropdownButtonFormField<String>(
                    value: milanB.id,
                    decoration: const InputDecoration(labelText: 'Second Profile'),
                    items: profiles
                        .map((p) => DropdownMenuItem(
                            value: p.id, child: Text('${p.name} (${p.relation})')))
                        .toList(),
                    onChanged: (v) {
                      if (v != null) setState(() => _milanProfileBId = v);
                    },
                  ),
                  const SizedBox(height: 14),
                  Text('Compatibility Score: $score / 36',
                      style: theme.textTheme.titleLarge?.copyWith(
                          color: accent, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 6),
                  Text(
                    'Sample Ashtakoot match between ${milanA.name} and ${milanB.name} showing balanced temperament and mutual understanding.',
                  ),
                ],
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),

        // Gemstone & Remedies (Informational Guidance Only)
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Gemstone & Remedies (Informational)',
                    style: theme.textTheme.titleMedium
                        ?.copyWith(fontWeight: FontWeight.w700)),
                const SizedBox(height: 6),
                Text(
                  'Note: General traditional guidance only, not a guaranteed result.',
                  style: theme.textTheme.bodySmall?.copyWith(color: accent),
                ),
                const SizedBox(height: 10),
                ...kGemstoneRemedies.map((r) => ListTile(
                      contentPadding: EdgeInsets.zero,
                      title: Text('${r.planet} — ${r.gemstone}'),
                      subtitle: Text('${r.metal} · ${r.day}\n${r.guidance}'),
                    )),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
