import 'dart:async';
import 'package:flutter/material.dart';
import '../mock_data.dart';
import '../services/analytics_service.dart';
import '../state/app_controllers.dart';
import '../widgets/consultation_dialogs.dart';
import '../widgets/cosmic_widgets.dart';

class AstrologersScreen extends StatefulWidget {
  final AppSettingsController settings;
  final AppSessionController session;
  final VoidCallback onOpenWallet;

  const AstrologersScreen({
    super.key,
    required this.settings,
    required this.session,
    required this.onOpenWallet,
  });

  @override
  State<AstrologersScreen> createState() => _AstrologersScreenState();
}

class _AstrologersScreenState extends State<AstrologersScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _selectedCategory = 'All';
  String _selectedLanguage = 'All';
  bool _onlyFavourites = false;
  AstrologerSortOption _sortBy = AstrologerSortOption.onlineFirst;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  List<AstrologerProfile> get _filteredAstrologers {
    final query = _searchController.text.trim().toLowerCase();
    final filtered = kSampleAstrologers.where((astro) {
      if (widget.session.blockedIds.contains(astro.id)) return false;
      if (_onlyFavourites && !widget.session.favouriteIds.contains(astro.id)) {
        return false;
      }
      if (_selectedCategory != 'All' &&
          !astro.specialties.contains(_selectedCategory)) {
        return false;
      }
      if (_selectedLanguage != 'All' &&
          !astro.languages.contains(_selectedLanguage)) {
        return false;
      }
      if (query.isNotEmpty) {
        final match = astro.name.toLowerCase().contains(query) ||
            astro.specialties.any((s) => s.toLowerCase().contains(query)) ||
            astro.languages.any((l) => l.toLowerCase().contains(query));
        if (!match) return false;
      }
      return true;
    }).toList();

    filtered.sort((a, b) {
      switch (_sortBy) {
        case AstrologerSortOption.topRated:
          return b.rating.compareTo(a.rating);
        case AstrologerSortOption.priceLowToHigh:
          return a.pricePerMinute.compareTo(b.pricePerMinute);
        case AstrologerSortOption.onlineFirst:
          if (a.isOnline != b.isOnline) return a.isOnline ? -1 : 1;
          return b.rating.compareTo(a.rating);
      }
    });
    return filtered;
  }

  Future<void> _startConfirmedChat(AstrologerProfile astro) async {
    final ok = await showConsultationConfirmDialog(
      context: context,
      astrologer: astro,
      session: widget.session,
      onOpenWallet: widget.onOpenWallet,
      channel: 'Chat',
    );
    if (!ok || !mounted) return;
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => ChatSessionScreen(
          astrologer: astro,
          settings: widget.settings,
          session: widget.session,
        ),
      ),
    );
  }

  Future<void> _startConfirmedCall(AstrologerProfile astro) async {
    final ok = await showConsultationConfirmDialog(
      context: context,
      astrologer: astro,
      session: widget.session,
      onOpenWallet: widget.onOpenWallet,
      channel: 'Call',
    );
    if (!ok || !mounted) return;
    final deducted = widget.session.deductAmount(astro.pricePerMinute);
    widget.session.recordConsultation(
      astrologer: astro,
      channel: 'Call',
      durationSeconds: 60,
      amountDeductedInr: deducted,
    );
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Sample call with ${astro.name} logged (₹$deducted).'),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final accent = widget.settings.accentColor;
    final items = _filteredAstrologers;

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 110),
      children: [
        Text('Astrologers',
            style: theme.textTheme.headlineMedium
                ?.copyWith(fontWeight: FontWeight.w700)),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: TextField(
                controller: _searchController,
                onChanged: (_) => setState(() {}),
                decoration: const InputDecoration(
                  hintText: 'Search name, specialty, language',
                  prefixIcon: Icon(Icons.search),
                ),
              ),
            ),
            const SizedBox(width: 10),
            DropdownButton<AstrologerSortOption>(
              value: _sortBy,
              onChanged: (val) {
                if (val != null) setState(() => _sortBy = val);
              },
              items: const [
                DropdownMenuItem(
                    value: AstrologerSortOption.onlineFirst,
                    child: Text('Online first')),
                DropdownMenuItem(
                    value: AstrologerSortOption.topRated,
                    child: Text('Top rated')),
                DropdownMenuItem(
                    value: AstrologerSortOption.priceLowToHigh,
                    child: Text('Price low-high')),
              ],
            ),
          ],
        ),
        const SizedBox(height: 12),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              Padding(
                padding: const EdgeInsets.only(right: 8),
                child: FilterChip(
                  avatar: Icon(
                    _onlyFavourites ? Icons.favorite : Icons.favorite_border,
                    size: 16,
                    color: _onlyFavourites ? Colors.redAccent : null,
                  ),
                  label: Text('Favourites (${widget.session.favouriteIds.length})'),
                  selected: _onlyFavourites,
                  onSelected: (v) => setState(() => _onlyFavourites = v),
                ),
              ),
              ...kAstrologerCategories.map((cat) => Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: FilterChip(
                      label: Text(cat),
                      selected: _selectedCategory == cat,
                      onSelected: (_) => setState(() => _selectedCategory = cat),
                    ),
                  )),
            ],
          ),
        ),
        const SizedBox(height: 8),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: kAstrologerLanguages
                .map((lang) => Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: ChoiceChip(
                        label: Text(lang == 'All' ? 'All Languages' : lang),
                        selected: _selectedLanguage == lang,
                        onSelected: (_) =>
                            setState(() => _selectedLanguage = lang),
                      ),
                    ))
                .toList(),
          ),
        ),
        const SizedBox(height: 14),
        ...items.map((astro) {
          final isFav = widget.session.favouriteIds.contains(astro.id);
          return Card(
            margin: const EdgeInsets.only(bottom: 12),
            child: InkWell(
              borderRadius: BorderRadius.circular(20),
              onTap: () {
                Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => AstrologerProfileScreen(
                      astrologer: astro,
                      settings: widget.settings,
                      session: widget.session,
                      onOpenWallet: widget.onOpenWallet,
                    ),
                  ),
                );
              },
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        CircleAvatar(
                          backgroundColor: accent.withValues(alpha: 0.2),
                          child: Text(astro.name.substring(0, 1)),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Flexible(
                                    child: Text(astro.name,
                                        overflow: TextOverflow.ellipsis,
                                        style: theme.textTheme.titleMedium
                                            ?.copyWith(
                                                fontWeight: FontWeight.w700)),
                                  ),
                                  if (astro.isVerified) ...[
                                    const SizedBox(width: 6),
                                    Icon(Icons.verified,
                                        size: 16, color: accent),
                                    const SizedBox(width: 2),
                                    Text('Verified',
                                        style: TextStyle(
                                            fontSize: 11,
                                            color: accent,
                                            fontWeight: FontWeight.w600)),
                                  ],
                                ],
                              ),
                              Text(
                                  '${astro.specialties.join(' · ')} · ${astro.yearsExperience} yrs · ${astro.totalSessions} sessions',
                                  style: theme.textTheme.bodySmall),
                              Text(
                                  '★ ${astro.rating.toStringAsFixed(1)} (${astro.reviewCount}) · ₹${astro.pricePerMinute}/min',
                                  style: theme.textTheme.bodySmall
                                      ?.copyWith(fontWeight: FontWeight.w600)),
                            ],
                          ),
                        ),
                        IconButton(
                          tooltip: 'Toggle Favourite',
                          onPressed: () =>
                              widget.session.toggleFavourite(astro.id),
                          icon: Icon(
                            isFav ? Icons.favorite : Icons.favorite_border,
                            color: isFav ? Colors.redAccent : null,
                          ),
                        ),
                        Container(
                          width: 10,
                          height: 10,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: astro.isOnline ? Colors.green : Colors.grey,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      'You will only be charged for the time you chat.',
                      style: theme.textTheme.labelSmall,
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        Expanded(
                          child: FilledButton.icon(
                            onPressed: () => _startConfirmedChat(astro),
                            icon: const Icon(Icons.chat_bubble_outline, size: 16),
                            label: const Text('Chat'),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () => _startConfirmedCall(astro),
                            icon: const Icon(Icons.call_outlined, size: 16),
                            label: const Text('Call'),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          );
        }),
      ],
    );
  }
}

class AstrologerProfileScreen extends StatefulWidget {
  final AstrologerProfile astrologer;
  final AppSettingsController settings;
  final AppSessionController session;
  final VoidCallback? onOpenWallet;

  const AstrologerProfileScreen({
    super.key,
    required this.astrologer,
    required this.settings,
    required this.session,
    this.onOpenWallet,
  });

  @override
  State<AstrologerProfileScreen> createState() =>
      _AstrologerProfileScreenState();
}

class _AstrologerProfileScreenState extends State<AstrologerProfileScreen> {
  ScheduledBooking? _confirmedBooking;

  Future<void> _openScheduleFlow() async {
    if (widget.session.isUnder18) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('You must be 18 or older to book paid sessions.'),
        ),
      );
      return;
    }
    final now = DateTime.now();
    final date = await showDatePicker(
      context: context,
      initialDate: now.add(const Duration(days: 1)),
      firstDate: now,
      lastDate: now.add(const Duration(days: 30)),
    );
    if (date == null || !mounted) return;
    final time = await showTimePicker(
      context: context,
      initialTime: const TimeOfDay(hour: 17, minute: 0),
    );
    if (time == null || !mounted) return;

    final dateStr =
        '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';
    final timeStr = time.format(context);
    final booking = widget.session.scheduleSession(
      astrologer: widget.astrologer,
      date: dateStr,
      time: timeStr,
      topic: widget.astrologer.specialties.first,
    );
    setState(() => _confirmedBooking = booking);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final accent = widget.settings.accentColor;
    final astro = widget.astrologer;
    final isFollowed = widget.session.followedIds.contains(astro.id);
    final recentReviews = widget.session.reviewsForAstrologer(astro);

    return Scaffold(
      appBar: AppBar(
        title: Text(astro.name),
        backgroundColor: Colors.transparent,
        actions: [
          PopupMenuButton<String>(
            onSelected: (choice) {
              if (choice == 'report') {
                widget.session.reportAstrologer(astro.id);
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Reported ${astro.name} for review.')),
                );
              } else if (choice == 'block') {
                widget.session.blockAstrologer(astro.id);
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Blocked ${astro.name}.')),
                );
              }
            },
            itemBuilder: (_) => const [
              PopupMenuItem(value: 'report', child: Text('Report')),
              PopupMenuItem(value: 'block', child: Text('Block')),
            ],
          ),
        ],
      ),
      body: CelestialBackground(
        settings: widget.settings,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 36),
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(astro.name,
                              style: theme.textTheme.headlineSmall
                                  ?.copyWith(fontWeight: FontWeight.w700)),
                        ),
                        if (astro.isVerified)
                          Chip(
                            avatar: Icon(Icons.verified, size: 16, color: accent),
                            label: const Text('Verified'),
                          ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(
                        '${astro.specialties.join(' · ')} · ${astro.languages.join(', ')}'),
                    const SizedBox(height: 4),
                    Text(
                        '${astro.yearsExperience} yrs exp · ${astro.totalSessions} total sessions · ★ ${astro.rating} (${astro.reviewCount} reviews)'),
                    const SizedBox(height: 6),
                    Text(
                      '₹${astro.pricePerMinute}/min · You will only be charged for the time you chat.',
                      style: TextStyle(color: accent, fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 10),
                    Text(
                      'Astrologers are independent. Ask the Stars does not guarantee outcomes.',
                      style: theme.textTheme.bodySmall,
                    ),
                    const SizedBox(height: 14),
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () {
                              widget.session.toggleFollow(astro.id);
                              setState(() {});
                            },
                            icon: Icon(isFollowed
                                ? Icons.check
                                : Icons.person_add_alt),
                            label: Text(isFollowed ? 'Following' : 'Follow'),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: _openScheduleFlow,
                            icon: const Icon(Icons.calendar_today_outlined),
                            label: const Text('Schedule'),
                          ),
                        ),
                      ],
                    ),
                    if (_confirmedBooking != null) ...[
                      const SizedBox(height: 12),
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(14),
                          color: Colors.green.withValues(alpha: 0.16),
                        ),
                        child: Text(
                          'Booking Confirmed · ID: ${_confirmedBooking!.bookingCode}\n${_confirmedBooking!.date} at ${_confirmedBooking!.time}',
                          style: theme.textTheme.bodySmall,
                        ),
                      ),
                    ],
                    const SizedBox(height: 16),
                    Text('About',
                        style: theme.textTheme.titleSmall
                            ?.copyWith(fontWeight: FontWeight.w700)),
                    const SizedBox(height: 4),
                    Text(astro.about, style: theme.textTheme.bodyMedium),
                    const SizedBox(height: 16),
                    Text('Recent reviews',
                        style: theme.textTheme.titleSmall
                            ?.copyWith(fontWeight: FontWeight.w700)),
                    const SizedBox(height: 8),
                    ...recentReviews.map((r) => ListTile(
                          contentPadding: EdgeInsets.zero,
                          title: Text('${r.reviewerName} · ★ ${r.rating}/5'),
                          subtitle: Text(r.comment),
                          trailing: Text(r.dateLabel),
                        )),
                    const SizedBox(height: 14),
                    SizedBox(
                      width: double.infinity,
                      child: FilledButton(
                        onPressed: () async {
                          final ok = await showConsultationConfirmDialog(
                            context: context,
                            astrologer: astro,
                            session: widget.session,
                            onOpenWallet: widget.onOpenWallet ?? () {},
                          );
                          if (!ok || !context.mounted) return;
                          Navigator.of(context).push(
                            MaterialPageRoute(
                              builder: (_) => ChatSessionScreen(
                                astrologer: astro,
                                settings: widget.settings,
                                session: widget.session,
                              ),
                            ),
                          );
                        },
                        child: Text('Chat now · ₹${astro.pricePerMinute}/min'),
                      ),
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

class _ChatMessageItem {
  final String id;
  final bool isUser;
  final String text;

  const _ChatMessageItem({
    required this.id,
    required this.isUser,
    required this.text,
  });
}

class ChatSessionScreen extends StatefulWidget {
  final AstrologerProfile astrologer;
  final AppSettingsController settings;
  final AppSessionController session;

  const ChatSessionScreen({
    super.key,
    required this.astrologer,
    required this.settings,
    required this.session,
  });

  @override
  State<ChatSessionScreen> createState() => _ChatSessionScreenState();
}

class _ChatSessionScreenState extends State<ChatSessionScreen> {
  final TextEditingController _inputController = TextEditingController();
  final List<_ChatMessageItem> _messages = [];
  Timer? _timer;
  Timer? _reconnectTimer;
  Timer? _connectedBannerTimer;
  int _elapsedSeconds = 0;
  int _deductedTotal = 0;
  int _replyIdx = 0;
  String? _connectionStatus; // 'Reconnecting...' or 'Connected'
  bool _awaitingReply = false;
  int _awaitingReplySeconds = 0;
  bool _notRespondingTriggered = false;

  @override
  void initState() {
    super.initState();
    AnalyticsService.instance.logChatStarted(
      astrologerId: widget.astrologer.id,
      pricePerMinute: widget.astrologer.pricePerMinute,
    );
    _messages.add(_ChatMessageItem(
      id: 'm_welcome',
      isUser: false,
      text: 'Namaste! I am ${widget.astrologer.name}. Ask your question anytime.',
    ));

    // Simulate a brief dropped connection -> Reconnecting... (3s) -> Connected
    _reconnectTimer = Timer(const Duration(seconds: 4), () {
      if (!mounted) return;
      setState(() => _connectionStatus = 'Reconnecting...');
      _connectedBannerTimer = Timer(const Duration(seconds: 3), () {
        if (!mounted) return;
        setState(() => _connectionStatus = 'Connected');
      });
    });

    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      setState(() {
        _elapsedSeconds++;
        if (_awaitingReply && !_notRespondingTriggered) {
          _awaitingReplySeconds++;
          if (_awaitingReplySeconds >= 60) {
            _notRespondingTriggered = true;
          }
        }
      });

      if (_elapsedSeconds > 0 &&
          _elapsedSeconds % 60 == 0 &&
          !_notRespondingTriggered) {
        final deducted =
            widget.session.deductAmount(widget.astrologer.pricePerMinute);
        setState(() => _deductedTotal += deducted);
        if (widget.session.walletBalanceInr <= 0 && mounted) {
          _showRechargeDialog();
        }
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    _reconnectTimer?.cancel();
    _connectedBannerTimer?.cancel();
    _inputController.dispose();
    super.dispose();
  }

  void _showRechargeDialog() {
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Recharge to continue'),
        content: const Text('Your wallet balance reached ₹0.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('OK'),
          ),
        ],
      ),
    );
  }

  Future<void> _endChat({String defaultRefundStatus = 'Not required'}) async {
    _timer?.cancel();
    int rating = 5;
    final commentCtrl = TextEditingController();
    ConsultationRecord? savedRecord;

    await showDialog<void>(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: const Text('Session Summary'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Duration: ${_elapsedSeconds}s'),
                Text('Amount deducted: ₹$_deductedTotal'),
                Text(
                  'Refund status: ${savedRecord?.refundStatus ?? defaultRefundStatus}',
                  style: const TextStyle(fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 10),
                Row(
                  children: List.generate(5, (i) {
                    final star = i + 1;
                    return IconButton(
                      onPressed: () => setDialogState(() => rating = star),
                      icon: Icon(
                        star <= rating ? Icons.star : Icons.star_border,
                        color: widget.settings.accentColor,
                      ),
                    );
                  }),
                ),
                TextField(
                  controller: commentCtrl,
                  decoration: const InputDecoration(
                    labelText: 'Optional review comment',
                  ),
                ),
                const SizedBox(height: 10),
                TextButton.icon(
                  onPressed: () async {
                    savedRecord ??= widget.session.recordConsultation(
                      astrologer: widget.astrologer,
                      channel: 'Chat',
                      durationSeconds: _elapsedSeconds,
                      amountDeductedInr: _deductedTotal,
                      ratingGiven: rating,
                      ratingComment: commentCtrl.text,
                      refundStatus: defaultRefundStatus,
                    );
                    await showSessionProblemReportDialog(
                      context: ctx,
                      record: savedRecord!,
                      session: widget.session,
                    );
                    savedRecord = widget.session.consultations
                        .firstWhere((c) => c.id == savedRecord!.id);
                    setDialogState(() {});
                  },
                  icon: const Icon(Icons.report_problem_outlined, size: 18),
                  label: const Text('Report a problem with this session'),
                ),
              ],
            ),
          ),
          actions: [
            FilledButton(
              onPressed: () {
                savedRecord ??= widget.session.recordConsultation(
                  astrologer: widget.astrologer,
                  channel: 'Chat',
                  durationSeconds: _elapsedSeconds,
                  amountDeductedInr: _deductedTotal,
                  ratingGiven: rating,
                  ratingComment: commentCtrl.text,
                  refundStatus: defaultRefundStatus,
                );
                Navigator.of(ctx).pop();
              },
              child: const Text('Submit & Close'),
            ),
          ],
        ),
      ),
    );
    commentCtrl.dispose();
    if (mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final balance = widget.session.walletBalanceInr;
    final lowBalance = balance <= widget.astrologer.pricePerMinute * 2;
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.astrologer.name),
        backgroundColor: Colors.transparent,
        actions: [
          TextButton(onPressed: () => _endChat(), child: const Text('End Chat')),
          PopupMenuButton<String>(
            onSelected: (choice) {
              if (choice == 'report') {
                widget.session.reportAstrologer(widget.astrologer.id);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Astrologer reported.')),
                );
              } else if (choice == 'block') {
                widget.session.blockAstrologer(widget.astrologer.id);
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Astrologer blocked.')),
                );
              }
            },
            itemBuilder: (_) => const [
              PopupMenuItem(value: 'report', child: Text('Report')),
              PopupMenuItem(value: 'block', child: Text('Block')),
            ],
          ),
        ],
      ),
      body: CelestialBackground(
        settings: widget.settings,
        child: Column(
          children: [
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              color: Colors.blueGrey.withValues(alpha: 0.25),
              child: const Text(
                'Do not share bank details, OTPs, or passwords.',
                style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
              ),
            ),
            if (_connectionStatus != null)
              Container(
                width: double.infinity,
                padding:
                    const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                color: _connectionStatus == 'Reconnecting...'
                    ? Colors.orange.withValues(alpha: 0.25)
                    : Colors.green.withValues(alpha: 0.22),
                child: Text(
                  _connectionStatus!,
                  style: const TextStyle(
                      fontSize: 12, fontWeight: FontWeight.w600),
                ),
              ),
            if (_notRespondingTriggered)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(12),
                color: Colors.redAccent.withValues(alpha: 0.22),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'The astrologer is not responding. Your balance has not been charged for this time.',
                      style:
                          TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 6),
                    Row(
                      children: [
                        OutlinedButton(
                          onPressed: () {
                            setState(() {
                              _notRespondingTriggered = false;
                              _awaitingReplySeconds = 0;
                            });
                          },
                          child: const Text('Retry'),
                        ),
                        const SizedBox(width: 8),
                        FilledButton.tonal(
                          onPressed: () =>
                              _endChat(defaultRefundStatus: 'Under review'),
                          child: const Text('Request refund'),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            if (lowBalance)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(10),
                color: Colors.amber.withValues(alpha: 0.25),
                child: Text(
                    'Low balance: ₹$balance left (₹${widget.astrologer.pricePerMinute}/min)'),
              ),
            Expanded(
              child: ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: _messages.length,
                itemBuilder: (context, idx) {
                  final msg = _messages[idx];
                  final reported = widget.session.isMessageReported(msg.id);
                  return Align(
                    alignment: msg.isUser
                        ? Alignment.centerRight
                        : Alignment.centerLeft,
                    child: Card(
                      child: Padding(
                        padding: const EdgeInsets.all(12),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(msg.text),
                            if (!msg.isUser)
                              TextButton(
                                style: TextButton.styleFrom(
                                  padding: EdgeInsets.zero,
                                  minimumSize: const Size(0, 26),
                                  tapTargetSize:
                                      MaterialTapTargetSize.shrinkWrap,
                                ),
                                onPressed: reported
                                    ? null
                                    : () {
                                        widget.session
                                            .reportChatMessage(msg.id);
                                        setState(() {});
                                        ScaffoldMessenger.of(context)
                                            .showSnackBar(
                                          const SnackBar(
                                              content:
                                                  Text('Message reported.')),
                                        );
                                      },
                                child: Text(
                                  reported ? 'Reported' : 'Report',
                                  style: const TextStyle(fontSize: 11),
                                ),
                              ),
                          ],
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _inputController,
                      decoration:
                          const InputDecoration(hintText: 'Type message...'),
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton.filled(
                    onPressed: () {
                      final text = _inputController.text.trim();
                      if (text.isEmpty) return;
                      if (widget.session.walletBalanceInr <= 0) {
                        _showRechargeDialog();
                        return;
                      }
                      setState(() {
                        _messages.add(_ChatMessageItem(
                          id: 'u_${DateTime.now().millisecondsSinceEpoch}',
                          isUser: true,
                          text: text,
                        ));
                        _inputController.clear();
                        _awaitingReply = true;
                        _awaitingReplySeconds = 0;
                        _notRespondingTriggered = false;
                      });
                      Future.delayed(const Duration(milliseconds: 550), () {
                        if (!mounted) return;
                        setState(() {
                          _awaitingReply = false;
                          _awaitingReplySeconds = 0;
                          _messages.add(_ChatMessageItem(
                            id: 'a_${DateTime.now().millisecondsSinceEpoch}',
                            isUser: false,
                            text: kSampleAstrologerReplies[
                                _replyIdx % kSampleAstrologerReplies.length],
                          ));
                          _replyIdx++;
                        });
                      });
                    },
                    icon: const Icon(Icons.send),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
