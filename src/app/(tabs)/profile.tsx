import * as Haptics from "expo-haptics";
import { useRouter, type Href } from "expo-router";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../../contexts/AuthContext";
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
    await strongVibration();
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1.5,
    borderBottomColor: "#B51F1F",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 32,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },
  accountCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: "center",
    marginBottom: 20,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#FEF2F2",
    borderWidth: 1.5,
    borderColor: "#FECACA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarIcon: {
    fontSize: 32,
  },
  customerName: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111827",
  },
  customerEmail: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },
  menuGroup: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    overflow: "hidden",
    marginBottom: 24,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 15,
    backgroundColor: "#FFFFFF",
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  menuIcon: {
    fontSize: 18,
  },
  menuTextBox: {
    flex: 1,
    marginRight: 8,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  menuSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  chevron: {
    fontSize: 22,
    color: "#9CA3AF",
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginLeft: 68,
  },
  logoutButton: {
    backgroundColor: "#C41E22",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
