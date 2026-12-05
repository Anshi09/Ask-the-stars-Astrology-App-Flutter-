import 'package:flutter/material.dart';
import '../state/app_controllers.dart';
import '../widgets/cosmic_widgets.dart';

class NotificationsScreen extends StatelessWidget {
  final AppSettingsController settings;
  final AppSessionController session;

  const NotificationsScreen({
    super.key,
    required this.settings,
    required this.session,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final accent = settings.accentColor;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        backgroundColor: Colors.transparent,
        actions: [
          TextButton(
            onPressed: session.markAllNotificationsRead,
            child: const Text('Mark read'),
          ),
        ],
      ),
      body: CelestialBackground(
        settings: settings,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 36),
          children: [
            Card(
              child: Column(
                children: [
                  SwitchListTile(
                    title: const Text('Chat Alerts'),
                    subtitle: const Text('Astrologer online & chat end updates'),
                    value: session.chatAlertsEnabled,
                    onChanged: (v) =>
                        session.updateNotificationPrefs(chatAlerts: v),
                  ),
                  ListTile(
                    title: const Text('Daily Horoscope Reminder'),
                    subtitle: Text('Scheduled at ${session.horoscopeReminderTime} (placeholder)'),
                    trailing: const Icon(Icons.schedule),
                    onTap: () async {
                      final picked = await showTimePicker(
                        context: context,
                        initialTime: const TimeOfDay(hour: 8, minute: 0),
                      );
                      if (picked != null) {
                        final formatted =
                            '${picked.hour.toString().padLeft(2, '0')}:${picked.minute.toString().padLeft(2, '0')}';
                        session.updateNotificationPrefs(
                            horoscopeTime: formatted);
                        await session.notificationsService
                            .scheduleDailyHoroscopePlaceholder(picked);
                      }
                    },
                  ),
                  SwitchListTile(
                    title: const Text('Offers & Coupons'),
                    value: session.offerAlertsEnabled,
                    onChanged: (v) =>
                        session.updateNotificationPrefs(offerAlerts: v),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Text('Recent Alerts',
                style: theme.textTheme.titleMedium
                    ?.copyWith(fontWeight: FontWeight.w700)),
            const SizedBox(height: 8),
            ...session.notifications.map((n) => Card(
                  child: ListTile(
                    leading: Icon(
                      n.type == 'horoscope'
                          ? Icons.auto_awesome
                          : n.type == 'offer'
                              ? Icons.local_offer_outlined
                              : Icons.notifications_active_outlined,
                      color: n.unread ? accent : null,
                    ),
                    title: Text(n.title),
                    subtitle: Text('${n.body}\n${n.timeLabel}'),
                  ),
                )),
          ],
        ),
      ),
    );
  }
}
