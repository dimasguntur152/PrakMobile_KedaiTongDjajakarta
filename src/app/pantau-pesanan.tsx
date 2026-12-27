import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  ensureNotificationPermission,
  scheduleOrderSuccessNotification,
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

export default function PantauPesananScreen() {
  const router = useRouter();
  const { name, price, proofName } = useLocalSearchParams<{
    name?: string;
    price?: string;
    proofName?: string;
  }>();

  const [isReady, setIsReady] = useState(false);

  async function handleCheckStatus() {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsReady(true);
  }

  async function handleProceedSuccess() {
    await strongVibration();
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const granted = await ensureNotificationPermission();
    if (granted) {
      await setupNotificationChannel();
      await scheduleOrderSuccessNotification(String(name ?? "Pesanan"));
    }

    router.replace({
      pathname: "/pesanan-berhasil",
      params: {
        name: name ?? "Pesanan",
      },
    });
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerDivider} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Kartu Status Pesanan */}
        <View style={styles.statusCard}>
          <View
            style={[
              styles.statusBadge,
              isReady ? styles.statusBadgeReady : styles.statusBadgePending,
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                isReady
                  ? styles.statusBadgeTextReady
                  : styles.statusBadgeTextPending,
              ]}
            >
              {isReady ? "SUDAH SIAP DIAMBIL" : "BELUM SIAP (SEDANG DIPROSES)"}
            </Text>
          </View>

          <Text style={styles.statusTitle}>
            {isReady
              ? "Pesanan Anda Sudah Siap!"
              : "Pesanan Anda Sedang Disiapkan"}
          </Text>

          <Text style={styles.statusDesc}>
            {isReady
              ? "Silakan ambil pesanan Anda di kasir Kedai Tong Djajakarta."
              : "Pembayaran telah dikonfirmasi. Mohon tunggu sebentar, kedai sedang menyiapkan pesanan pickup Anda."}
          </Text>
        </View>

        {/* Ringkasan Pemesanan */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Ringkasan Pesanan</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Pesanan</Text>
            <Text style={styles.infoValue}>{name ?? "-"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Total Dibayar</Text>
            <Text style={styles.infoValue}>{price ?? "-"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Bukti Pembayaran</Text>
            <Text style={styles.infoValue} numberOfLines={1}>
              {proofName ?? "Terunggah"}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Metode</Text>
            <Text style={styles.infoValue}>Pickup (Ambil di Kedai)</Text>
          </View>
        </View>

        {/* Tombol Aksi */}
        {!isReady ? (
          <Pressable
            accessibilityRole="button"
            onPress={handleCheckStatus}
            style={styles.checkButton}
          >
            <Text style={styles.buttonText}>Cek Status Pesanan</Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={handleProceedSuccess}
            style={styles.finishButton}
          >
            <Text style={styles.buttonText}>Pesanan Sudah Diterima</Text>
          </Pressable>
        )}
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
    paddingBottom: 32,
  },
  statusCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  statusBadgePending: {
    backgroundColor: "#FEF3C7",
  },
  statusBadgeReady: {
    backgroundColor: "#DCFCE7",
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  statusBadgeTextPending: {
    color: "#B45309",
  },
  statusBadgeTextReady: {
    color: "#15803D",
  },
  statusTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },
  statusDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: "#4B5563",
    textAlign: "center",
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 16,
    padding: 18,
    marginBottom: 22,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    gap: 12,
  },
  infoLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
    flexShrink: 1,
    textAlign: "right",
  },
  checkButton: {
    backgroundColor: "#B51F1F",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },
  finishButton: {
    backgroundColor: "#2E9B57",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
