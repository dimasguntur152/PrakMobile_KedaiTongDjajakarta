import * as Haptics from "expo-haptics";
import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  cancelScheduledReminders,
  ensureNotificationPermission,
  scheduleDailyPromoReminder,
  setupNotificationChannel,
} from "../lib/notifications";

async function strongVibration() {
  for (let i = 0; i < 3; i++) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    if (i < 2) {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
}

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
      await strongVibration();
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
      await strongVibration();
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

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  headerDivider: {
    height: 1.5,
    backgroundColor: "#B51F1F",
    width: "100%",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: "#4B5563",
    marginBottom: 20,
  },
  scheduleButton: {
    backgroundColor: "#2E9B57",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#6B7280",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
  },
  disabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
