import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const supported = Platform.OS !== 'web';

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'Class reminders',
      importance: Notifications.AndroidImportance.HIGH,
    }).catch(() => {});
  }
}

async function allowed() {
  if (!supported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.status === 'granted') return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.status === 'granted';
}

/** Reminds the member 1 hour before a booked class. Returns the notification id. */
export async function scheduleClassReminder(title: string, startISO: string): Promise<string | null> {
  if (!(await allowed())) return null;
  const when = new Date(new Date(startISO).getTime() - 60 * 60 * 1000);
  if (when.getTime() < Date.now() + 5000) return null; // class starts within the hour
  return Notifications.scheduleNotificationAsync({
    content: { title: `${title} starts in 1 hour`, body: 'Wrap your hands and get ready 🥊' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
  });
}

export async function cancelReminder(id?: string) {
  if (supported && id) await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
}

/** Shows a notification on this device right away (used for announcements in the demo). */
export async function notifyNow(title: string, body: string) {
  if (!(await allowed())) return;
  await Notifications.scheduleNotificationAsync({ content: { title, body }, trigger: null });
}
