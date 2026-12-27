import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useAuth } from "../contexts/AuthContext";
import { createOrder, uploadPaymentProof } from "../services/orderService";
import type { OrderItem } from "../types/order";

interface UploadedProof {
  name: string;
  uri: string;
  mimeType?: string;
}

async function strongVibration() {
  for (let i = 0; i < 3; i++) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    if (i < 2) {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
}

export default function PembayaranScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { name, price, totalAmount, items } = useLocalSearchParams<{
    name?: string;
    price?: string;
    totalAmount?: string;
    items?: string;
  }>();

  const [proof, setProof] = useState<UploadedProof | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const parsedItems = useMemo<OrderItem[]>(() => {
    if (!items) return [];
    try {
      const parsed = JSON.parse(items);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [items]);

  async function handlePickImage() {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Izin Galeri Ditolak",
          "Izinkan akses galeri di pengaturan HP untuk memilih bukti pembayaran.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.85,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const asset = result.assets[0];
      const fileName =
        asset.fileName || `bukti-${Date.now()}.jpg`;

      setProof({
        name: fileName,
        uri: asset.uri,
        mimeType: asset.mimeType || "image/jpeg",
      });
    } catch (error) {
      Alert.alert(
        "Gagal Membuka Galeri",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    }
  }

  async function handleConfirmPayment() {
    if (submitting) return;

    if (!proof) {
      Alert.alert(
        "Bukti Pembayaran Diperlukan",
        "Silakan pilih gambar bukti pembayaran dari galeri terlebih dahulu.",
      );
      return;
    }

    if (!user) {
      Alert.alert("Sesi Berakhir", "Silakan login ulang terlebih dahulu.");
      router.replace("/login");
      return;
    }

    try {
      setSubmitting(true);
      await strongVibration();

      const customerName =
        user.user_metadata?.callsign ||
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "Customer";

      const customerEmail = user.email || "-";
      const numericTotal =
        Number(totalAmount) ||
        Number(String(price ?? "0").replace(/[^\d]/g, "")) ||
        0;

      const proofUrl = await uploadPaymentProof(
        user.id,
        proof.uri,
        proof.name,
        proof.mimeType,
      );

      const createdOrder = await createOrder({
        userId: user.id,
        customerName,
        customerEmail,
        items: parsedItems,
        totalAmount: numericTotal,
        paymentProofUrl: proofUrl,
        paymentProofName: proof.name,
      });

      router.replace({
        pathname: "/menunggu-konfirmasi" as Href,
        params: {
          orderId: createdOrder.id,
          orderNumber: createdOrder.order_number,
          name: name ?? "Pesanan",
          price: price ?? "Rp 0",
          proofName: proof.name,
        },
      } as Href);
    } catch (error) {
      Alert.alert(
        "Gagal Mengirim Pembayaran",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setSubmitting(false);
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
        {/* Total Pembayaran */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Pembayaran</Text>
          <Text style={styles.totalPrice}>{price ?? "Rp 0"}</Text>
          <Text style={styles.orderSummary}>{name ?? "Pesanan"}</Text>
        </View>

        {/* QRIS */}
        <View style={styles.qrisCard}>
          <Text style={styles.cardTitle}>Scan QRIS Kedai Tong Djajakarta</Text>
          <Text style={styles.cardSubtitle}>
            Silakan scan kode QRIS di bawah ini sesuai nominal total pembayaran.
          </Text>
          <View style={styles.qrisImageBox}>
            <Image
              source={require("../../assets/images/qris-kedai.jpg")}
              style={styles.qrisImage}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* Upload Bukti Pembayaran */}
        <View style={styles.uploadCard}>
          <Text style={styles.cardTitle}>Upload Bukti Pembayaran</Text>
          <Text style={styles.cardSubtitle}>
            Pilih gambar bukti transfer QRIS dari galeri HP Anda.
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={handlePickImage}
            disabled={submitting}
            style={styles.uploadButton}
          >
            <Text style={styles.uploadButtonText}>
              {proof
                ? "Ganti Gambar Bukti Pembayaran"
                : "Pilih Gambar dari Galeri"}
            </Text>
          </Pressable>

          {proof && (
            <View style={styles.proofBox}>
              <Image
                source={{ uri: proof.uri }}
                style={styles.proofPreview}
                resizeMode="cover"
              />
              <Text style={styles.proofFileName} numberOfLines={2}>
                Gambar terpilih: {proof.name}
              </Text>
            </View>
          )}
        </View>

        {/* Konfirmasi Pembayaran */}
        <Pressable
          accessibilityRole="button"
          onPress={handleConfirmPayment}
          disabled={submitting}
          style={[styles.confirmButton, submitting && styles.disabled]}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.confirmButtonText}>Konfirmasi Pembayaran</Text>
          )}
        </Pressable>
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
  totalCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  totalPrice: {
    fontSize: 26,
    fontWeight: "700",
    color: "#B51F1F",
    marginTop: 4,
  },
  orderSummary: {
    fontSize: 13,
    color: "#374151",
    marginTop: 4,
  },
  qrisCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
    textAlign: "center",
  },
  cardSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 14,
  },
  qrisImageBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  qrisImage: {
    width: 220,
    height: 220,
  },
  uploadCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
  },
  uploadButton: {
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderStyle: "dashed",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    backgroundColor: "#FEF2F2",
  },
  uploadButtonText: {
    color: "#B51F1F",
    fontSize: 14,
    fontWeight: "700",
  },
  proofBox: {
    marginTop: 14,
    alignItems: "center",
    gap: 8,
  },
  proofPreview: {
    width: 120,
    height: 120,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  proofFileName: {
    fontSize: 13,
    color: "#2E9B57",
    fontWeight: "600",
    textAlign: "center",
  },
  confirmButton: {
    backgroundColor: "#B51F1F",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  disabled: {
    opacity: 0.6,
  },
});
