import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useMemo } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { formatRupiah } from "../services/coffeeService";

interface OrderDetailItem {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

async function strongVibration() {
  for (let i = 0; i < 3; i++) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    if (i < 2) {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
}

export default function DetailPesanan() {
  const router = useRouter();
  const { name, price, items } = useLocalSearchParams<{
    name?: string;
    price?: string;
    items?: string;
  }>();

  const parsedItems = useMemo<OrderDetailItem[]>(() => {
    if (!items) return [];
    try {
      const parsed = JSON.parse(items);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [items]);

  const totalNumeric = useMemo(() => {
    if (parsedItems.length > 0) {
      return parsedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );
    }
    const digits = String(price ?? "0").replace(/[^\d]/g, "");
    return Number(digits) || 0;
  }, [parsedItems, price]);

  async function handleGoToPayment() {
    await strongVibration();
    router.push({
      pathname: "/pembayaran" as Href,
      params: {
        name: name ?? "Pesanan",
        price: price ?? "Rp 0",
        totalAmount: String(totalNumeric),
        items: items ?? "[]",
      },
    } as Href);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Detail Pesanan</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Informasi Pickup */}
        <View style={styles.pickupBanner}>
          <Text style={styles.pickupIcon}>🏪</Text>
          <View style={styles.pickupTextBox}>
            <Text style={styles.pickupTitle}>Hanya Pickup (Ambil di Kedai)</Text>
            <Text style={styles.pickupDesc}>
              Aplikasi ini hanya melayani pengambilan langsung di Kedai Tong
              Djajakarta, tidak tersedia layanan antar.
            </Text>
          </View>
        </View>

        {/* Daftar Menu Dipesan */}
        <Text style={styles.sectionTitle}>Menu yang Dipesan</Text>

        {parsedItems.length > 0 ? (
          <View style={styles.itemsCard}>
            {parsedItems.map((item, idx) => (
              <View
                key={`${item.id}-${idx}`}
                style={[
                  styles.itemRow,
                  idx < parsedItems.length - 1 && styles.itemDivider,
                ]}
              >
                <Image
                  source={{ uri: item.image }}
                  style={styles.itemImage}
                  resizeMode="contain"
                />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={styles.itemMeta}>
                    {item.quantity}x {formatRupiah(item.price)}
                  </Text>
                </View>
                <Text style={styles.itemSubtotal}>
                  {formatRupiah(item.price * item.quantity)}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.itemsCard}>
            <View style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{name ?? "Pesanan"}</Text>
              </View>
              <Text style={styles.itemSubtotal}>{price ?? "Rp 0"}</Text>
            </View>
          </View>
        )}

        {/* Total Pembayaran */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total yang Harus Dibayar</Text>
          <Text style={styles.totalAmount}>{price ?? "Rp 0"}</Text>
        </View>
      </ScrollView>

      {/* Tombol Aksi */}
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Kembali</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          style={styles.paymentButton}
          onPress={handleGoToPayment}
        >
          <Text style={styles.paymentButtonText}>Pembayaran</Text>
        </Pressable>
      </View>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  scrollView: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 28,
  },
  pickupBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FEF2F2",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    gap: 10,
  },
  pickupIcon: {
    fontSize: 20,
    marginTop: 2,
  },
  pickupTextBox: {
    flex: 1,
  },
  pickupTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#B51F1F",
    marginBottom: 3,
  },
  pickupDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: "#4B5563",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10,
  },
  itemsCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  itemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  itemImage: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: "#F9FAFB",
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
    marginRight: 8,
  },
  itemName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  itemMeta: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 3,
  },
  itemSubtotal: {
    fontSize: 14,
    fontWeight: "700",
    color: "#B51F1F",
  },
  totalCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#B51F1F",
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1.5,
    borderTopColor: "#B51F1F",
  },
  backButton: {
    flex: 1,
    backgroundColor: "#6B7280",
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  backButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  paymentButton: {
    flex: 1,
    backgroundColor: "#B51F1F",
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  paymentButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
