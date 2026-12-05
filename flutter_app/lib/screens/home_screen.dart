import 'package:flutter/material.dart';
import '../l10n/app_strings.dart';
import '../mock_data.dart';
import '../state/app_controllers.dart';
import '../widgets/consultation_dialogs.dart';
import '../widgets/cosmic_widgets.dart';
import 'astrologers_screen.dart';
import 'notifications_screen.dart';

class HomeScreen extends StatefulWidget {
  final AppSettingsController settings;
  final AppSessionController session;
  final VoidCallback onOpenAstrologers;

  const HomeScreen({
    super.key,
    required this.settings,
    required this.session,
    required this.onOpenAstrologers,
  });

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  ZodiacSign _selectedSign = kZodiacSigns.first;
  final Set<String> _flippedIds = {};
  HoroscopePeriod _period = HoroscopePeriod.today;

  String _horoscopeCopy(ZodiacSign sign) {
    if (widget.session.isOffline) {
      return widget.session.offlineCache.cachedTodayHoroscopes[sign.id] ??
          sign.todayHoroscope;
    }
    switch (_period) {
      case HoroscopePeriod.today:
        return sign.todayHoroscope;
      case HoroscopePeriod.tomorrow:
        return sign.tomorrowHoroscope;
      case HoroscopePeriod.weekly:
        return sign.weeklyHoroscope;
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final accent = widget.settings.accentColor;
    final strings = AppStrings.of(widget.session.appLanguage);
    final followed = kSampleAstrologers
        .where((a) =>
            widget.session.followedIds.contains(a.id) &&
            !widget.session.blockedIds.contains(a.id))
        .toList();
    final matchedAstrologers =
        widget.session.astrologersSortedByInterests.take(3).toList();

    return LayoutBuilder(
      builder: (context, constraints) {
        final crossAxisCount = constraints.maxWidth >= 900
            ? 4
            : constraints.maxWidth >= 600
                ? 3
                : 2;

        return ListView(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 110),
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    strings.homeTitle,
                    style: theme.textTheme.headlineMedium
                        ?.copyWith(fontWeight: FontWeight.w700),
                  ),
                ),
                IconButton(
                  tooltip: strings.notificationsLabel,
                  onPressed: () {
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => NotificationsScreen(
                          settings: widget.settings,
                          session: widget.session,
                        ),
                      ),
                    );
                  },
                  icon: Badge(
                    isLabelVisible: widget.session.unreadNotificationCount > 0,
                    label: Text('${widget.session.unreadNotificationCount}'),
                    child: const Icon(Icons.notifications_outlined),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),

            if (!widget.session.offerBannerDismissed)
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Card(
                  color: accent.withValues(alpha: 0.16),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 14, vertical: 10),
                    child: Row(
                      children: [
                        Icon(Icons.auto_awesome, color: accent),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            'First chat at a discounted rate',
                            style: theme.textTheme.titleSmall
                                ?.copyWith(fontWeight: FontWeight.w700),
                          ),
                        ),
                        TextButton(
                          onPressed: widget.onOpenAstrologers,
                          child: const Text('Explore'),
                        ),
                        IconButton(
                          onPressed: widget.session.dismissOfferBanner,
                          icon: const Icon(Icons.close, size: 18),
                        ),
                      ],
                    ),
                  ),
                ),
              ),

            // Daily Panchang Card (with Offline Cache indicator)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(strings.panchangTitle,
                            style: theme.textTheme.titleMedium
                                ?.copyWith(fontWeight: FontWeight.w700)),
                        Text(
                          widget.session.isOffline
                              ? 'Offline, showing last updated (${widget.session.offlineCache.lastUpdatedLabel})'
                              : kDailyPanchang.dateLabel,
                          style: theme.textTheme.labelSmall?.copyWith(
                            color: widget.session.isOffline ? Colors.amber : null,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 12,
                      runSpacing: 8,
                      children: [
                        _PanchangChip(
                          'Tithi',
                          widget.session.isOffline
                              ? widget.session.offlineCache.panchangTithi
                              : kDailyPanchang.tithi,
                        ),
                        _PanchangChip(
                          'Nakshatra',
                          widget.session.isOffline
                              ? widget.session.offlineCache.panchangNakshatra
                              : kDailyPanchang.nakshatra,
                        ),
                        _PanchangChip(
                          'Yoga',
                          widget.session.isOffline
                              ? widget.session.offlineCache.panchangYoga
                              : kDailyPanchang.yoga,
                        ),
                        _PanchangChip(
                          'Karan',
                          widget.session.isOffline
                              ? widget.session.offlineCache.panchangKaran
                              : kDailyPanchang.karan,
                        ),
                        _PanchangChip(
                          'Sunrise',
                          widget.session.isOffline
                              ? widget.session.offlineCache.panchangSunrise
                              : kDailyPanchang.sunrise,
                        ),
                        _PanchangChip(
                          'Sunset',
                          widget.session.isOffline
                              ? widget.session.offlineCache.panchangSunset
                              : kDailyPanchang.sunset,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),

            // Following Astrologers with "Now Online" alert
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(strings.followingTitle,
                        style: theme.textTheme.titleMedium
                            ?.copyWith(fontWeight: FontWeight.w700)),
                    const SizedBox(height: 8),
                    if (followed.isEmpty)
                      Text('Follow astrologers to see when they are online.',
                          style: theme.textTheme.bodySmall)
                    else
                      ...followed.map((a) => ListTile(
                            contentPadding: EdgeInsets.zero,
                            title: Text(a.name),
                            subtitle: Text(
                              a.isOnline
                                  ? 'Now online · ₹${a.pricePerMinute}/min'
                                  : 'Offline · ₹${a.pricePerMinute}/min',
                              style: TextStyle(
                                color: a.isOnline ? Colors.greenAccent : null,
                                fontSize: 12,
                              ),
                            ),
                            trailing: FilledButton.tonal(
                              onPressed: () async {
                                final ok = await showConsultationConfirmDialog(
                                  context: context,
                                  astrologer: a,
                                  session: widget.session,
                                  onOpenWallet: widget.onOpenAstrologers,
                                );
                                if (!ok || !context.mounted) return;
                                Navigator.of(context).push(
                                  MaterialPageRoute(
                                    builder: (_) => ChatSessionScreen(
                                      astrologer: a,
                                      settings: widget.settings,
                                      session: widget.session,
                                    ),
                                  ),
                                );
                              },
                              child: const Text('Chat'),
                            ),
                          )),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),

            // Upcoming Scheduled Sessions
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(strings.upcomingTitle,
                        style: theme.textTheme.titleMedium
                            ?.copyWith(fontWeight: FontWeight.w700)),
                    const SizedBox(height: 8),
                    if (widget.session.scheduledBookings.isEmpty)
                      Text('No scheduled sessions yet.',
                          style: theme.textTheme.bodySmall)
                    else
                      ...widget.session.scheduledBookings.map(
                        (b) => ListTile(
                          contentPadding: EdgeInsets.zero,
                          title: Text(b.astrologerName),
                          subtitle: Text('${b.date} at ${b.time} · ${b.topic}'),
                          trailing: Chip(label: Text(b.bookingCode)),
                        ),
                      ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),

            // Matched by Quiz Interests
            Text('Matched to Your Interests',
                style: theme.textTheme.titleMedium
                    ?.copyWith(fontWeight: FontWeight.w700)),
            const SizedBox(height: 6),
            ...matchedAstrologers.map((a) => Card(
                  child: ListTile(
                    title: Text(a.name),
                    subtitle: Text(
                        '${a.specialties.join(' · ')} · ₹${a.pricePerMinute}/min'),
                    trailing: Text('★ ${a.rating.toStringAsFixed(1)}'),
                    onTap: () {
                      Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (_) => AstrologerProfileScreen(
                            astrologer: a,
                            settings: widget.settings,
                            session: widget.session,
                          ),
                        ),
                      );
                    },
                  ),
                )),
            const SizedBox(height: 12),

            // Daily Horoscope with Today / Tomorrow / Weekly
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('${_selectedSign.symbol} ${_selectedSign.name}',
                            style: theme.textTheme.titleLarge
                                ?.copyWith(fontWeight: FontWeight.w700)),
                        SegmentedButton<HoroscopePeriod>(
                          segments: const [
                            ButtonSegment(
                                value: HoroscopePeriod.today,
                                label: Text('Today')),
                            ButtonSegment(
                                value: HoroscopePeriod.tomorrow,
                                label: Text('Tomorrow')),
                            ButtonSegment(
                                value: HoroscopePeriod.weekly,
                                label: Text('Weekly')),
                          ],
                          selected: {_period},
                          onSelectionChanged: (val) =>
                              setState(() => _period = val.first),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    if (widget.session.isOffline) ...[
                      Text(
                        'Offline, showing last updated (${widget.session.offlineCache.lastUpdatedLabel})',
                        style: theme.textTheme.labelSmall
                            ?.copyWith(color: Colors.amber),
                      ),
                      const SizedBox(height: 6),
                    ],
                    Text(_horoscopeCopy(_selectedSign),
                        style: theme.textTheme.bodyMedium),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),

            // 12 Zodiac Sign Flip Grid
            GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: kZodiacSigns.length,
              gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: crossAxisCount,
                crossAxisSpacing: 12,
                mainAxisSpacing: 12,
                childAspectRatio: 1.0,
              ),
              itemBuilder: (context, index) {
                final sign = kZodiacSigns[index];
                return FlippableZodiacCard(
                  sign: sign,
                  isFlipped: _flippedIds.contains(sign.id),
                  isSelected: _selectedSign.id == sign.id,
                  accentColor: accent,
                  onFlip: () {
                    setState(() {
                      _selectedSign = sign;
                      if (_flippedIds.contains(sign.id)) {
                        _flippedIds.remove(sign.id);
                      } else {
                        _flippedIds.add(sign.id);
                      }
                    });
                  },
                  onOpenDetail: () {
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => ZodiacDetailScreen(
                          sign: sign,
                          settings: widget.settings,
                        ),
                      ),
                    );
                  },
                );
              },
            ),
            const SizedBox(height: 18),

            // 3 Sample Astrology Basics Articles
            Text(strings.articlesTitle,
                style: theme.textTheme.titleLarge
                    ?.copyWith(fontWeight: FontWeight.w700)),
            const SizedBox(height: 8),
            ...kAstrologyArticles.map((article) => Card(
                  child: ListTile(
                    title: Text(article.title),
                    subtitle: Text('${article.category} · ${article.readTime}'),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () {
                      Navigator.of(context).push(
                        MaterialPageRoute(
                          builder: (_) => ArticleReaderScreen(
                            article: article,
                            settings: widget.settings,
                          ),
                        ),
                      );
                    },
                  ),
                )),
          ],
        );
      },
    );
  }
}

class _PanchangChip extends StatelessWidget {
  final String label;
  final String value;

  const _PanchangChip(this.label, this.value);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12),
        color: Colors.black.withValues(alpha: 0.14),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(label, style: Theme.of(context).textTheme.labelSmall),
          Text(value,
              style: Theme.of(context)
                  .textTheme
                  .bodySmall
                  ?.copyWith(fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }
}

class ArticleReaderScreen extends StatelessWidget {
  final AstrologyArticle article;
  final AppSettingsController settings;

  const ArticleReaderScreen({
    super.key,
    required this.article,
    required this.settings,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(article.category), backgroundColor: Colors.transparent),
      body: CelestialBackground(
        settings: settings,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 36),
          children: [
            Text(article.title,
                style: theme.textTheme.headlineSmall
                    ?.copyWith(fontWeight: FontWeight.w700)),
            const SizedBox(height: 6),
            Text(article.readTime, style: theme.textTheme.labelMedium),
            const SizedBox(height: 18),
            ...article.paragraphs.map((p) => Padding(
                  padding: const EdgeInsets.only(bottom: 14),
                  child: Text(p, style: theme.textTheme.bodyLarge),
                )),
          ],
        ),
      ),
    );
  }
}
