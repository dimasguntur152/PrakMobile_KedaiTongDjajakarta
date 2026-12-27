import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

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
  const { name, price } = useLocalSearchParams<{
    name?: string;
    price?: string;
  }>();

  const [proof, setProof] = useState<UploadedProof | null>(null);

  async function handlePickFile() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/*", "application/pdf"],
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const file = result.assets[0];
      setProof({
        name: file.name,
        uri: file.uri,
        mimeType: file.mimeType,
      });
    } catch (error) {
      Alert.alert(
        "Gagal Memilih File",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    }
  }

  async function handleConfirmPayment() {
    if (!proof) {
      Alert.alert(
        "Bukti Pembayaran Diperlukan",
        "Silakan upload file bukti pembayaran terlebih dahulu sebelum konfirmasi.",
      );
      return;
    }

    await strongVibration();
    router.replace({
      pathname: "/pantau-pesanan" as Href,
      params: {
        name: name ?? "Pesanan",
        price: price ?? "Rp 0",
        proofName: proof.name,
      },
    } as Href);
  }

  const isImageProof =
    proof?.mimeType?.startsWith("image/") ||
    /\.(jpg|jpeg|png|webp)$/i.test(proof?.name ?? "");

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
            Unggah foto atau file bukti transfer QRIS Anda.
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={handlePickFile}
            style={styles.uploadButton}
          >
            <Text style={styles.uploadButtonText}>
              {proof ? "Ganti File Bukti Pembayaran" : "Pilih File Bukti Pembayaran"}
            </Text>
          </Pressable>

          {proof && (
            <View style={styles.proofBox}>
              {isImageProof && (
                <Image
                  source={{ uri: proof.uri }}
                  style={styles.proofPreview}
                  resizeMode="cover"
                />
              )}
              <Text style={styles.proofFileName} numberOfLines={2}>
                File terpilih: {proof.name}
              </Text>
            </View>
          )}
        </View>

        {/* Konfirmasi Pembayaran */}
        <Pressable
          accessibilityRole="button"
          onPress={handleConfirmPayment}
          style={styles.confirmButton}
        >
          <Text style={styles.confirmButtonText}>Konfirmasi Pembayaran</Text>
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
});
