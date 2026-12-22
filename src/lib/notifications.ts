import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// 1. Minta izin notifikasi
export async function ensureNotificationPermission(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

// 2. Setup channel khusus Android 8+
export async function setupNotificationChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
      sound: 'default',
    });
  }
}

// 3. Notifikasi LOKAL INSTAN — dipicu saat "Pesanan Berhasil"
export async function scheduleOrderSuccessNotification(orderName: string) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Pesanan Berhasil! 🎉',
      body: `Pesanan ${orderName} sudah tercatat. Silakan tunggu di kedai ya!`,
      sound: true,
      data: { screen: '/pesanan-berhasil' },
    },
    trigger: null, // null = langsung muncul sekarang
  });
}

// 4. Notifikasi TERJADWAL — setiap hari pukul 12:00
export async function scheduleDailyPromoReminder() {
  return await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Lunch Promo Kedai Tong Djajakarta 🍲',
      body: 'Makan siang bareng teman? Kopi & makanan favorit siap menunggu di Kedai Tong Djajakarta!',
      sound: true,
      data: { screen: '/' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 22,
      minute: 17,
    },
  });
}

// 5. Batalkan semua notifikasi terjadwal
export async function cancelScheduledReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}