import * as Clipboard from "expo-clipboard";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { useState } from "react";
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../lib/supabase";

export default function PushTokenScreen() {
  const { user } = useAuth();
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function registerForPush() {
    try {
      setLoading(true);

      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
          name: "default",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#FF231F7C",
        });
      }

      if (!Device.isDevice) {
        Alert.alert(
          "Bukan HP Fisik",
          "Token push hanya bisa didapatkan di HP fisik, bukan emulator/web.",
        );
        return;
      }

      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        Alert.alert(
          "Izin Ditolak",
          "Aktifkan notifikasi di pengaturan HP terlebih dahulu.",
        );
        return;
      }

      const projectId =
        Constants?.expoConfig?.extra?.eas?.projectId ??
        Constants?.easConfig?.projectId;

      if (!projectId) {
        Alert.alert(
          "projectId Tidak Ditemukan",
          "Jalankan npx eas-cli init dulu di terminal.",
        );
        return;
      }

      const pushToken = await Notifications.getExpoPushTokenAsync({
        projectId,
      });
      console.log("ExponentPushToken:", pushToken.data);
      setToken(pushToken.data);
    } catch (e: any) {
      Alert.alert("Gagal", e?.message ?? "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  async function copyToken() {
    if (!token) {
      Alert.alert("Belum Ada Token", "Klik Ambil Token dulu.");
      return;
    }
    await Clipboard.setStringAsync(token);
    Alert.alert("Berhasil", "Token disalin ke clipboard.");
  }

  async function saveTokenToDatabase() {
    if (!token || !user) {
      Alert.alert("Belum Siap", "Ambil token dulu atau login ulang.");
      return;
    }
    try {
      const { error } = await supabase
        .from("push_tokens")
        .upsert({ user_id: user.id, token }, { onConflict: "user_id,token" });
      if (error) throw error;
      Alert.alert("Berhasil", "Token tersimpan di database.");
    } catch (e: any) {
      Alert.alert(
        "Gagal Menyimpan",
        e?.message ?? "Tabel push_tokens mungkin belum dibuat.",
      );
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
      <View style={styles.headerDivider} />
      <View style={styles.container}>
        <Text style={styles.icon}>📲</Text>
        <Text style={styles.title}>Push Token</Text>
        <Text style={styles.subtitle}>
          Ambil ExponentPushToken perangkat kamu, lalu kirim notifikasi uji coba
          melalui https://expo.dev/notifications
        </Text>

        <View style={styles.tokenBox}>
          <Text style={styles.tokenLabel}>EXPONENT PUSH TOKEN</Text>
          <Text selectable style={styles.tokenText}>
            {token ?? "(belum ada — klik tombol di bawah)"}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && styles.disabled]}
          onPress={registerForPush}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Memuat..." : "Ambil / Refresh Token"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={copyToken}>
          <Text style={styles.buttonText}>Salin Token</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.saveButton]}
          onPress={saveTokenToDatabase}
        >
          <Text style={styles.buttonText}>Simpan Token ke Database</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  headerDivider: { height: 1.5, backgroundColor: "#B51F1F", width: "100%" },
  container: { flex: 1, padding: 24, justifyContent: "center" },
  icon: { fontSize: 48, textAlign: "center", marginBottom: 8 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#B51F1F",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: "#6B3A24",
    textAlign: "center",
    marginBottom: 20,
  },
  tokenBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: "#B51F1F",
  },
  tokenLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#B51F1F",
    marginBottom: 6,
  },
  tokenText: { fontSize: 12, color: "#333" },
  button: {
    backgroundColor: "#B51F1F",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  saveButton: { backgroundColor: "#D9822B" },
  buttonText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 14 },
  disabled: { opacity: 0.6 },
});
