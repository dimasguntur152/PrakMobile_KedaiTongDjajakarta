import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export async function ensureNotificationPermission(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === "granted";
}

export async function setupNotificationChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: 5 as Notifications.AndroidImportance,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
      sound: "default",
    });
  }
}

export async function scheduleOrderSuccessNotification(orderName: string) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Pesanan Berhasil!",
      body: `Pesanan ${orderName} telah selesai. Ketuk untuk melihat riwayat pesanan di Aktivitas.`,
      sound: true,
      data: { screen: "/(tabs)/activity" },
    },
    trigger: null,
  });
}

export async function scheduleNewOrderAdminNotification(
  orderNumber: string,
  customerName: string,
) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Pesanan Baru Masuk!",
      body: `Pesanan ${orderNumber} dari ${customerName} sudah mengirim bukti pembayaran.`,
      sound: true,
      data: { screen: "/admin", tab: "orders" },
    },
    trigger: null,
  });
}

export async function scheduleDailyPromoReminder() {
  return await Notifications.scheduleNotificationAsync({
    content: {
      title: "Waktunya Makan Siang di Kedai! 🍲",
      body: "Jangan lupa makan siang di Kedai Tong Djajakarta. Kopi & makanan favoritmu sudah siap!",
      sound: true,
      data: { screen: "/" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 12,
      minute: 0,
    },
  });
}

export async function cancelScheduledReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
