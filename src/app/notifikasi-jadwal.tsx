import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import {
  cancelScheduledReminders,
  ensureNotificationPermission,
  scheduleDailyPromoReminder,
  setupNotificationChannel,
} from "../lib/notifications";
import { jadwalStyles as styles } from "../styles";

export default function NotifikasiJadwalScreen() {
  const [busy, setBusy] = useState(false);

  async function scheduleReminder() {
    if (busy) return;

    try {
      setBusy(true);
      const granted = await ensureNotificationPermission();

      if (!granted) {
        Alert.alert("Izin Ditolak", "Aktifkan notifikasi di pengaturan HP.");
        return;
      }

      await setupNotificationChannel();
      await scheduleDailyPromoReminder();
      Alert.alert(
        "Berhasil!",
        "Pengingat makan siang di kedai dijadwalkan pukul 12:00.",
      );
    } catch (error) {
      Alert.alert(
        "Gagal",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function cancelReminder() {
    if (busy) return;

    try {
      setBusy(true);
      await cancelScheduledReminders();
      Alert.alert("Dibatalkan", "Semua pengingat terjadwal telah dihapus.");
    } catch (error) {
      Alert.alert(
        "Gagal",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerDivider} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.title}>Pengingat Makan Siang di Kedai</Text>
          <Text style={styles.description}>
            Atur pengingat harian untuk makan siang di Kedai Tong Djajakarta
            setiap pukul 12:00.
          </Text>

        <Pressable
          accessibilityRole="button"
          onPress={scheduleReminder}
          disabled={busy}
          style={[styles.scheduleButton, busy && styles.disabled]}
        >
          <Text style={styles.buttonText}>
            {busy ? "Memproses..." : "Jadwalkan Makan Siang"}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={cancelReminder}
          disabled={busy}
          style={[styles.cancelButton, busy && styles.disabled]}
        >
          <Text style={styles.buttonText}>Batalkan Pengingat</Text>
        </Pressable>
      </View>
      </ScrollView>
    </View>
  );
}
