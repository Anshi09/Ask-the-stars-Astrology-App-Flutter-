import { Bell, CheckCheck, Clock, Sparkles, Tag, X } from 'lucide-react';
import { NotificationItem } from '../data/astrologyData';
import { NotificationPrefs } from '../utils/astrologyLogic';

interface NotificationsModalProps {
  accentColor: string;
  headingFontClass: string;
  surfaceStyle: React.CSSProperties;
  mutedSurfaceStyle: React.CSSProperties;
  notifications: ReadonlyArray<NotificationItem>;
  prefs: NotificationPrefs;
  onUpdatePrefs: (next: NotificationPrefs) => void;
  onMarkAllRead: () => void;
  onClose: () => void;
}

export function NotificationsModal({
  accentColor,
  headingFontClass,
  surfaceStyle,
  mutedSurfaceStyle,
  notifications,
  prefs,
  onUpdatePrefs,
  onMarkAllRead,
  onClose,
}: NotificationsModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
    >
      <div
        style={surfaceStyle}
        className="w-full max-w-xl max-h-[88vh] rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col gap-5 overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="notifications-modal-title" className={`${headingFontClass} text-2xl font-bold`}>
              Notifications
            </h2>
            <p className="text-xs opacity-75 mt-0.5">
              Recent activity alerts and local reminder preferences.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="min-h-[38px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark read</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Alert Preference Toggles & Horoscope Reminder Time Picker */}
        <section
          aria-label="Notification preferences"
          style={mutedSurfaceStyle}
          className="rounded-2xl p-4 space-y-3"
        >
          <p className="text-xs font-bold tracking-wide" style={{ color: accentColor }}>
            Alert Preferences (Sample Placeholder)
          </p>

          <label className="flex items-center justify-between gap-4 cursor-pointer min-h-[40px]">
            <span className="text-sm font-medium">Chat &amp; Online Alerts</span>
            <input
              type="checkbox"
              checked={prefs.chatAlerts}
              onChange={(e) => onUpdatePrefs({ ...prefs, chatAlerts: e.target.checked })}
              className="w-5 h-5 accent-amber-400 cursor-pointer"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 min-h-[40px]">
            <label htmlFor="horoscope-reminder-time" className="text-sm font-medium inline-flex items-center gap-2">
              <Clock className="w-4 h-4 opacity-75" />
              <span>Daily Horoscope Reminder</span>
            </label>
            <input
              id="horoscope-reminder-time"
              type="time"
              value={prefs.horoscopeReminderTime}
              onChange={(e) =>
                onUpdatePrefs({ ...prefs, horoscopeReminderTime: e.target.value })
              }
              style={surfaceStyle}
              className="min-h-[38px] px-3 rounded-xl text-xs font-semibold outline-none tabular-nums"
            />
          </div>

          <label className="flex items-center justify-between gap-4 cursor-pointer min-h-[40px]">
            <span className="text-sm font-medium">Offers &amp; Coupon Alerts</span>
            <input
              type="checkbox"
              checked={prefs.offersEnabled}
              onChange={(e) => onUpdatePrefs({ ...prefs, offersEnabled: e.target.checked })}
              className="w-5 h-5 accent-amber-400 cursor-pointer"
            />
          </label>
        </section>

        {/* Sample Notifications Feed */}
        <section aria-label="Recent notifications" className="space-y-2.5">
          {notifications.map((item) => {
            const Icon =
              item.type === 'horoscope' ? Sparkles : item.type === 'offer' ? Tag : Bell;
            return (
              <div
                key={item.id}
                style={{
                  ...mutedSurfaceStyle,
                  borderColor: item.unread ? accentColor : mutedSurfaceStyle.borderColor,
                  borderWidth: item.unread ? '1.5px' : '1px',
                }}
                className="rounded-2xl p-4 flex items-start gap-3.5"
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{item.title}</p>
                    <span className="text-[11px] opacity-65 shrink-0">{item.timeLabel}</span>
                  </div>
                  <p className="text-xs opacity-80 mt-0.5 leading-relaxed">{item.body}</p>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
