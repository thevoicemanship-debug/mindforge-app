import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const STREAK_REMINDER_ID = 1001;
const MEDITATION_REMINDER_ID = 1002;

export async function setupDailyReminders() {
  if (!Capacitor.isNativePlatform()) return;

  const { display } = await LocalNotifications.checkPermissions();
  if (display !== 'granted') {
    const result = await LocalNotifications.requestPermissions();
    if (result.display !== 'granted') return;
  }

  // Cancel existing scheduled notifications to avoid duplicates
  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length > 0) {
    await LocalNotifications.cancel({ notifications: pending.notifications });
  }

  // Schedule daily training reminder at 9 AM
  const trainingTime = new Date();
  trainingTime.setHours(9, 0, 0, 0);
  if (trainingTime <= new Date()) trainingTime.setDate(trainingTime.getDate() + 1);

  // Schedule daily meditation reminder at 7 PM
  const meditationTime = new Date();
  meditationTime.setHours(19, 0, 0, 0);
  if (meditationTime <= new Date()) meditationTime.setDate(meditationTime.getDate() + 1);

  await LocalNotifications.schedule({
    notifications: [
      {
        id: STREAK_REMINDER_ID,
        title: '🧠 Keep Your Streak Alive!',
        body: "Don't break your training streak — a quick 5-minute session is all it takes.",
        schedule: {
          at: trainingTime,
          repeats: true,
          every: 'day',
        },
        sound: undefined,
        smallIcon: 'ic_stat_icon',
        largeIcon: 'ic_launcher',
      },
      {
        id: MEDITATION_REMINDER_ID,
        title: '🧘 Time to Meditate',
        body: 'Wind down with a guided VBT meditation. Your mind will thank you.',
        schedule: {
          at: meditationTime,
          repeats: true,
          every: 'day',
        },
        sound: undefined,
        smallIcon: 'ic_stat_icon',
        largeIcon: 'ic_launcher',
      },
    ],
  });
}

export async function cancelAllReminders() {
  if (!Capacitor.isNativePlatform()) return;
  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length > 0) {
    await LocalNotifications.cancel({ notifications: pending.notifications });
  }
}
