import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useMemo } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { formatRupiah } from "../services/coffeeService";
import { detailStyles as styles } from "../styles";

interface OrderDetailItem {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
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

  function handleGoToPayment() {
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
