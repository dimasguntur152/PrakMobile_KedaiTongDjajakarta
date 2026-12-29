import * as Haptics from "expo-haptics";
import { useRouter, type Href } from "expo-router";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabase";
import { profileStyles as styles } from "../../styles";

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

  async function navigateWithHaptic(path: Href) {
    router.push(path);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Profil</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        {/* Kartu Akun */}
        <View style={styles.accountCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarIcon}>👤</Text>
          </View>
          <Text style={styles.customerName}>{displayName}</Text>
          <Text style={styles.customerEmail}>
            {user?.email || "Email tidak tersedia"}
          </Text>
        </View>

        {/* Daftar Menu Pengaturan */}
        <View style={styles.menuGroup}>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigateWithHaptic("/lokasi-kedai")}
            style={styles.menuRow}
          >
            <View style={styles.menuIconBox}>
              <Text style={styles.menuIcon}>📍</Text>
            </View>
            <View style={styles.menuTextBox}>
              <Text style={styles.menuTitle}>Lokasi Kedai</Text>
              <Text style={styles.menuSubtitle}>
                Lihat peta kedai dan lokasi saya
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            accessibilityRole="button"
            onPress={() => navigateWithHaptic("/notifikasi-jadwal" as Href)}
            style={styles.menuRow}
          >
            <View style={styles.menuIconBox}>
              <Text style={styles.menuIcon}>🔔</Text>
            </View>
            <View style={styles.menuTextBox}>
              <Text style={styles.menuTitle}>Notifikasi & Jadwal</Text>
              <Text style={styles.menuSubtitle}>
                Jadwalkan atau batalkan pengingat promo
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            accessibilityRole="button"
            onPress={() => navigateWithHaptic("/push")}
            style={styles.menuRow}
          >
            <View style={styles.menuIconBox}>
              <Text style={styles.menuIcon}>📲</Text>
            </View>
            <View style={styles.menuTextBox}>
              <Text style={styles.menuTitle}>Push Notification</Text>
              <Text style={styles.menuSubtitle}>
                Dapatkan, salin, atau simpan token push
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </View>

        {/* Tombol Logout */}
        <Pressable
          accessibilityRole="button"
          onPress={handleSignOut}
          style={styles.logoutButton}
        >
          <Text style={styles.logoutButtonText}>Keluar</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
