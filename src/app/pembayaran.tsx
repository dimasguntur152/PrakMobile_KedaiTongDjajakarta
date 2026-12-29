import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { useAuth } from "../contexts/AuthContext";
import { createOrder, uploadPaymentProof } from "../services/orderService";
import { pembayaranStyles as styles } from "../styles";
import type { OrderItem } from "../types/order";

interface UploadedProof {
  name: string;
  uri: string;
  mimeType?: string;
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
