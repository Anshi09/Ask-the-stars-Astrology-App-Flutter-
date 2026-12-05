import 'package:flutter/material.dart';
import '../mock_data.dart';
import '../state/app_controllers.dart';

/// Reusable confirmation dialog before starting a paid Chat or Call session.
Future<bool> showConsultationConfirmDialog({
  required BuildContext context,
  required AstrologerProfile astrologer,
  required AppSessionController session,
  required VoidCallback onOpenWallet,
  String channel = 'Chat',
}) async {
  if (session.isUnder18) {
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('18+ Required for Paid Sessions'),
        content: const Text(
          'You must be 18 or older to book paid sessions. You can still use free Horoscope, Panchang, Articles, and Kundli tools.',
        ),
        actions: [
          FilledButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('OK'),
          ),
        ],
      ),
    );
    return false;
  }

  final minBalanceNeeded = astrologer.pricePerMinute;
  final hasEnough = session.walletBalanceInr >= minBalanceNeeded;

  final confirmed = await showDialog<bool>(
    context: context,
    builder: (ctx) => AlertDialog(
      title: Text('Confirm $channel Session'),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Astrologer: ${astrologer.name}',
              style: const TextStyle(fontWeight: FontWeight.w700)),
          const SizedBox(height: 6),
          Text('Price per minute: ₹${astrologer.pricePerMinute}/min'),
          Text('Minimum balance needed: ₹$minBalanceNeeded'),
          Text('Your current balance: ₹${session.walletBalanceInr}'),
          const SizedBox(height: 8),
          const Text(
            'You will only be charged for the time you chat.',
            style: TextStyle(fontSize: 12),
          ),
          if (!hasEnough) ...[
            const SizedBox(height: 10),
            const Text(
              'Insufficient balance for the first minute. Please recharge your wallet.',
              style: TextStyle(color: Colors.amber, fontSize: 12),
            ),
          ],
        ],
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(ctx).pop(false),
          child: const Text('Cancel'),
        ),
        if (!hasEnough)
          FilledButton(
            onPressed: () {
              Navigator.of(ctx).pop(false);
              onOpenWallet();
            },
            child: const Text('Go to Wallet'),
          )
        else
          FilledButton(
            onPressed: () => Navigator.of(ctx).pop(true),
            child: Text(channel == 'Call' ? 'Start call' : 'Start chat'),
          ),
      ],
    ),
  );

  return confirmed == true;
}

/// Reusable dialog to report a problem with a completed consultation session.
Future<void> showSessionProblemReportDialog({
  required BuildContext context,
  required ConsultationRecord record,
  required AppSessionController session,
}) async {
  String reason = kSessionProblemReasons.first;
  final detailsCtrl = TextEditingController();
  bool submitted = false;

  await showDialog<void>(
    context: context,
    builder: (ctx) => StatefulBuilder(
      builder: (ctx, setDialogState) => AlertDialog(
        title: const Text('Report a problem with this session'),
        content: submitted
            ? const Text(
                'We will review this and get back to you within 48 hours.',
              )
            : SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    DropdownButtonFormField<String>(
                      value: reason,
                      decoration: const InputDecoration(labelText: 'Reason'),
                      items: kSessionProblemReasons
                          .map((r) => DropdownMenuItem(value: r, child: Text(r)))
                          .toList(),
                      onChanged: (v) {
                        if (v != null) setDialogState(() => reason = v);
                      },
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: detailsCtrl,
                      maxLines: 3,
                      decoration: const InputDecoration(
                        labelText: 'Additional details',
                        hintText: 'Describe what happened...',
                      ),
                    ),
                  ],
                ),
              ),
        actions: [
          if (submitted)
            FilledButton(
              onPressed: () => Navigator.of(ctx).pop(),
              child: const Text('Done'),
            )
          else ...[
            TextButton(
              onPressed: () => Navigator.of(ctx).pop(),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () {
                session.reportSessionProblem(
                  consultationId: record.id,
                  reason: reason,
                  details: detailsCtrl.text.trim(),
                );
                setDialogState(() => submitted = true);
              },
              child: const Text('Submit Report'),
            ),
          ],
        ],
      ),
    ),
  );
  detailsCtrl.dispose();
}
