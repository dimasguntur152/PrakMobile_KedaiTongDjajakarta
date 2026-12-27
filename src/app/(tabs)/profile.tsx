import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../../contexts/AuthContext";
import {
  cancelScheduledReminders,
  ensureNotificationPermission,
  scheduleDailyPromoReminder,
  setupNotificationChannel,
} from "../../lib/notifications";
import { supabase } from "../../lib/supabase";

async function strongVibration() {
  for (let i = 0; i < 3; i++) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    if (i < 2) {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
}

export default function ProfileTab() {
  const router = useRouter();
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const displayName =
    user?.user_metadata?.callsign ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Pengguna";

  async function handleSignOut() {
    try {
      await strongVibration();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.replace("/login");
    } catch (error) {
      Alert.alert(
        "Gagal Keluar",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    }
  }

  async function openLocation() {
    await strongVibration();
    router.push("/lokasi-kedai");
  }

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
        "Pengingat promo harian dijadwalkan pukul 12:00.",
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

  async function openPushSettings() {
    await strongVibration();
    router.push("/push");
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF4E6" }} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 18, paddingBottom: 28 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 22 }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={{ fontSize: 27, fontWeight: "bold", color: "#B51F1F" }}>
              Profil
            </Text>
            <Text style={{ fontSize: 16, fontWeight: "600", color: "#4A2415", marginTop: 8 }}>
              {displayName}
            </Text>
            <Text style={{ fontSize: 13, color: "#666666", marginTop: 3 }}>
              {user?.email || "Email tidak tersedia"}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={handleSignOut}
            style={{ backgroundColor: "#B51F1F", paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8 }}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "bold" }}>
              Keluar
            </Text>
          </Pressable>
        </View>

        <Text style={{ fontSize: 18, fontWeight: "bold", color: "#4A2415", marginBottom: 10 }}>
          Lokasi Kedai
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={openLocation}
          style={{ backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#F0B35B", borderRadius: 9, padding: 15, marginBottom: 20 }}
        >
          <Text style={{ fontSize: 15, fontWeight: "600", color: "#4A2415" }}>
            📍  Lihat peta dan lokasi saya
          </Text>
          <Text style={{ fontSize: 13, color: "#777777", marginTop: 5 }}>
            Buka peta kedai dan lokasi perangkat.
          </Text>
        </Pressable>

        <Text style={{ fontSize: 18, fontWeight: "bold", color: "#4A2415", marginBottom: 10 }}>
          Notifikasi & Jadwal
        </Text>
        <View style={{ backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#F0B35B", borderRadius: 9, padding: 15, marginBottom: 20 }}>
          <Text style={{ fontSize: 14, lineHeight: 20, color: "#6B3A24", marginBottom: 12 }}>
            Atur pengingat promo harian pukul 12:00.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={scheduleReminder}
            disabled={busy}
            style={{ backgroundColor: "#2E9B57", paddingVertical: 12, paddingHorizontal: 14, borderRadius: 8, opacity: busy ? 0.6 : 1 }}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 14, fontWeight: "bold", textAlign: "center" }}>
              {busy ? "Memproses..." : "Jadwalkan Pengingat Promo"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={cancelReminder}
            disabled={busy}
            style={{ backgroundColor: "#777777", paddingVertical: 12, paddingHorizontal: 14, borderRadius: 8, marginTop: 9, opacity: busy ? 0.6 : 1 }}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 14, fontWeight: "bold", textAlign: "center" }}>
              Batalkan Pengingat
            </Text>
          </Pressable>
        </View>

        <Text style={{ fontSize: 18, fontWeight: "bold", color: "#4A2415", marginBottom: 10 }}>
          Push Notification
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={openPushSettings}
          style={{ backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#F0B35B", borderRadius: 9, padding: 15 }}
        >
          <Text style={{ fontSize: 15, fontWeight: "600", color: "#4A2415" }}>
            📲  Kelola token push
          </Text>
          <Text style={{ fontSize: 13, color: "#777777", marginTop: 5 }}>
            Ambil, salin, atau simpan token perangkat.
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}