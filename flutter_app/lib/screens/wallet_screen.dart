import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';
import '../mock_data.dart';
import '../state/app_controllers.dart';

class WalletScreen extends StatefulWidget {
  final AppSettingsController settings;
  final AppSessionController session;

  const WalletScreen({
    super.key,
    required this.settings,
    required this.session,
  });

  @override
  State<WalletScreen> createState() => _WalletScreenState();
}

class _WalletScreenState extends State<WalletScreen> {
  final TextEditingController _couponController = TextEditingController();
  final TextEditingController _giftPhoneController = TextEditingController();
  CouponDefinition? _appliedCoupon;
  String? _couponMessage;
  String _giftPackId = kRechargePacks[1].id;

  @override
  void dispose() {
    _couponController.dispose();
    _giftPhoneController.dispose();
    super.dispose();
  }

  void _applyCoupon() {
    final code = _couponController.text.trim().toUpperCase();
    final match = widget.session.validateCoupon(code);
    setState(() {
      _appliedCoupon = match;
      _couponMessage = match != null
          ? '${match.code} applied — ${match.description}'
          : 'Invalid or already used coupon. Try FIRST50 or WEEKEND10.';
    });
  }

  void _showUnder18BlockedSnack() {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('You must be 18 or older to book paid sessions.'),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final accent = widget.settings.accentColor;
    final isUnder18 = widget.session.isUnder18;
    final inviteCode =
        'STARS-${widget.session.userName.split(' ').first.toUpperCase()}25';

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 110),
      children: [
        Text('Wallet & Offers',
            style: theme.textTheme.headlineMedium
                ?.copyWith(fontWeight: FontWeight.w700)),
        const SizedBox(height: 12),

        if (isUnder18) ...[
          Card(
            color: Colors.amber.withValues(alpha: 0.14),
            child: const ListTile(
              leading: Icon(Icons.shield_outlined, color: Colors.amber),
              title: Text('Paid features locked'),
              subtitle: Text('You must be 18 or older to book paid sessions.'),
            ),
          ),
          const SizedBox(height: 12),
        ],

        Card(
          child: ListTile(
            title: const Text('Current Balance'),
            subtitle: Text(
              '₹${widget.session.walletBalanceInr}',
              style: theme.textTheme.headlineLarge
                  ?.copyWith(color: accent, fontWeight: FontWeight.w700),
            ),
            trailing: Icon(Icons.account_balance_wallet, color: accent, size: 32),
          ),
        ),
        const SizedBox(height: 14),

        // Coupon Input
        Row(
          children: [
            Expanded(
              child: TextField(
                controller: _couponController,
                enabled: !isUnder18,
                decoration: const InputDecoration(
                  hintText: 'Coupon: FIRST50 or WEEKEND10',
                ),
              ),
            ),
            const SizedBox(width: 8),
            FilledButton(
              onPressed: isUnder18 ? null : _applyCoupon,
              child: const Text('Apply'),
            ),
          ],
        ),
        if (_couponMessage != null) ...[
          const SizedBox(height: 6),
          Text(
            _couponMessage!,
            style: TextStyle(
              color: _appliedCoupon != null ? Colors.greenAccent : Colors.redAccent,
              fontSize: 12,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
        const SizedBox(height: 14),

        // Recharge Packs
        Text('Recharge Packs',
            style: theme.textTheme.titleMedium
                ?.copyWith(fontWeight: FontWeight.w700)),
        const SizedBox(height: 8),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: kRechargePacks.length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            crossAxisSpacing: 10,
            mainAxisSpacing: 10,
            childAspectRatio: 1.5,
          ),
          itemBuilder: (context, idx) {
            final pack = kRechargePacks[idx];
            final payable = _appliedCoupon != null
                ? (pack.amountInr * (1 - _appliedCoupon!.discountPercent / 100))
                    .round()
                : pack.amountInr;
            return Card(
              child: InkWell(
                borderRadius: BorderRadius.circular(20),
                onTap: () {
                  if (isUnder18) {
                    _showUnder18BlockedSnack();
                    return;
                  }
                  widget.session.rechargeWallet(pack, coupon: _appliedCoupon);
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text(
                          'Mock payment ₹$payable complete. Credited ₹${pack.totalCredit}.'),
                    ),
                  );
                },
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        pack.badgeLabel ?? 'Instant Top-Up',
                        style: TextStyle(
                            fontSize: 11,
                            color: pack.badgeLabel != null ? accent : null,
                            fontWeight: FontWeight.w600),
                      ),
                      Text('₹$payable',
                          style: theme.textTheme.headlineSmall
                              ?.copyWith(fontWeight: FontWeight.w700)),
                      Text(
                        pack.bonusInr > 0
                            ? '+₹${pack.bonusInr} bonus'
                            : 'Credit ₹${pack.amountInr}',
                        style: theme.textTheme.bodySmall,
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
        ),
        const SizedBox(height: 14),

        // Monthly Plus Subscription Plan
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Monthly Plus · ₹299/mo',
                        style: theme.textTheme.titleMedium
                            ?.copyWith(fontWeight: FontWeight.w700)),
                    if (widget.session.monthlyPlusSubscribed)
                      Chip(label: Text('Active', style: TextStyle(color: accent))),
                  ],
                ),
                const SizedBox(height: 6),
                const Text('• 1 free consultation minute per day'),
                const Text('• Detailed Today, Tomorrow & Weekly horoscope'),
                const SizedBox(height: 10),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton(
                    onPressed:
                        isUnder18 ? _showUnder18BlockedSnack : widget.session.toggleMonthlyPlus,
                    child: Text(widget.session.monthlyPlusSubscribed
                        ? 'Cancel Monthly Plus (Mock)'
                        : 'Subscribe Monthly Plus'),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // Referral Screen Card using share_plus
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Refer & Earn',
                        style: theme.textTheme.titleMedium
                            ?.copyWith(fontWeight: FontWeight.w700)),
                    Text('${widget.session.referralMinutesEarned} free min earned',
                        style: TextStyle(color: accent, fontWeight: FontWeight.w700)),
                  ],
                ),
                const SizedBox(height: 6),
                Text('Sample Invite Code: $inviteCode'),
                const SizedBox(height: 10),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    onPressed: () {
                      Share.share(
                        'Join Ask the Stars using my code $inviteCode for free astrology chat minutes!',
                      );
                      widget.session.recordReferralShare();
                    },
                    icon: const Icon(Icons.share_outlined),
                    label: const Text('Share invite'),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // Gift a Consultation
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Gift a Consultation',
                    style: theme.textTheme.titleMedium
                        ?.copyWith(fontWeight: FontWeight.w700)),
                const SizedBox(height: 10),
                DropdownButtonFormField<String>(
                  value: _giftPackId,
                  decoration: const InputDecoration(labelText: 'Select Pack'),
                  items: kRechargePacks
                      .map((p) => DropdownMenuItem(
                            value: p.id,
                            child: Text('₹${p.amountInr} Gift Credit'),
                          ))
                      .toList(),
                  onChanged: isUnder18
                      ? null
                      : (v) {
                          if (v != null) setState(() => _giftPackId = v);
                        },
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _giftPhoneController,
                  enabled: !isUnder18,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(
                      labelText: 'Recipient Phone Number (Mock)'),
                ),
                const SizedBox(height: 10),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.tonal(
                    onPressed: () {
                      if (isUnder18) {
                        _showUnder18BlockedSnack();
                        return;
                      }
                      final phone = _giftPhoneController.text.trim();
                      if (phone.length < 7) return;
                      final pack = kRechargePacks.firstWhere((p) => p.id == _giftPackId);
                      widget.session.giftConsultation(pack, phone);
                      _giftPhoneController.clear();
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text(
                              'Gift pack ₹${pack.amountInr} confirmed for $phone!'),
                        ),
                      );
                    },
                    child: const Text('Send Gift Pack'),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),

        Text('Transaction History',
            style: theme.textTheme.titleMedium
                ?.copyWith(fontWeight: FontWeight.w700)),
        const SizedBox(height: 8),
        ...widget.session.transactions.map((tx) => Card(
              child: ListTile(
                title: Text(tx.title),
                subtitle: Text('${tx.subtitle} · ${tx.timestampLabel}'),
                trailing: Text(
                  '${tx.isCredit ? '+' : '-'}₹${tx.amountInr}',
                  style: TextStyle(
                    fontWeight: FontWeight.w700,
                    color: tx.isCredit ? Colors.greenAccent : accent,
                  ),
                ),
              ),
            )),
      ],
    );
  }
}
