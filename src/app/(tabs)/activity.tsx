import { useFocusEffect, useRouter, type Href } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabase";
import { formatRupiah } from "../../services/coffeeService";
import { getMyOrders } from "../../services/orderService";
import type { OrderRecord } from "../../types/order";

function getStatusLabel(status: OrderRecord["order_status"]): string {
  switch (status) {
    case "menunggu_konfirmasi":
      return "Menunggu Konfirmasi";
    case "diproses":
      return "Diproses";
    case "siap_diambil":
      return "Siap Diambil";
    case "selesai":
      return "Selesai";
    case "dibatalkan":
      return "Dibatalkan";
    default:
      return status;
  }
}

export default function ActivityTab() {
  const router = useRouter();
  const { user } = useAuth();

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      const data = await getMyOrders(user.id);
      setOrders(data);
    } catch {
      // Keep previous list on transient error
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders]),
  );

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`my-orders-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          loadOrders();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, loadOrders]);

  function handleTrackOrder(order: OrderRecord) {
    const summaryName =
      Array.isArray(order.items) && order.items.length > 0
        ? order.items.map((i) => `${i.name} x${i.quantity}`).join(", ")
        : order.order_number;

    const targetPath =
      order.payment_status === "menunggu_konfirmasi"
        ? "/menunggu-konfirmasi"
        : "/pantau-pesanan";

    router.push({
      pathname: targetPath as Href,
      params: {
        orderId: order.id,
        orderNumber: order.order_number,
        name: summaryName,
        price: formatRupiah(Number(order.total_amount)),
        proofName: order.payment_proof_name ?? "Terunggah",
      },
    } as Href);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Aktivitas & Riwayat Pesanan</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadOrders();
            }}
            tintColor="#B51F1F"
          />
        }
      >
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#B51F1F" />
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Belum Ada Riwayat Pesanan</Text>
            <Text style={styles.emptyDesc}>
              Pesanan yang pernah Anda buat akan muncul di sini sehingga Anda
              bisa memantau status atau melihat riwayat pemesanan kapan saja.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/home")}
              style={styles.menuButton}
            >
              <Text style={styles.menuButtonText}>Lihat Menu</Text>
            </Pressable>
          </View>
        ) : (
          orders.map((order) => {
            const isOngoing =
              order.order_status === "menunggu_konfirmasi" ||
              order.order_status === "diproses" ||
              order.order_status === "siap_diambil";

            const isSuccess =
              order.order_status === "selesai" ||
              order.order_status === "siap_diambil";
            const isCancelled = order.order_status === "dibatalkan";

            return (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <View>
                    <Text style={styles.orderNumber}>{order.order_number}</Text>
                    <Text style={styles.orderDate}>
                      {new Date(order.created_at).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      isCancelled
                        ? styles.badgeRed
                        : isSuccess
                          ? styles.badgeGreen
                          : styles.badgeAmber,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        isCancelled
                          ? styles.textRed
                          : isSuccess
                            ? styles.textGreen
                            : styles.textAmber,
                      ]}
                    >
                      {getStatusLabel(order.order_status)}
                    </Text>
                  </View>
                </View>

                {/* Daftar Menu yang Dipesan */}
                <View style={styles.itemsBox}>
                  {(order.items ?? []).map((item, idx) => (
                    <View key={`${order.id}-${item.id}-${idx}`} style={styles.itemRow}>
                      <Image
                        source={{ uri: item.image }}
                        style={styles.itemImage}
                        resizeMode="contain"
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemName} numberOfLines={1}>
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

                <View style={styles.orderFooter}>
                  <View>
                    <Text style={styles.totalLabel}>Total Pembayaran</Text>
                    <Text style={styles.totalValue}>
                      {formatRupiah(Number(order.total_amount))}
                    </Text>
                  </View>

                  {isOngoing && (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => handleTrackOrder(order)}
                      style={styles.trackButton}
                    >
                      <Text style={styles.trackButtonText}>Pantau Pesanan</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })
        )}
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
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 32,
    flexGrow: 1,
  },
  centerBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 14,
    padding: 20,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
  },
  emptyDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: "#4B5563",
    marginTop: 8,
  },
  menuButton: {
    alignSelf: "flex-start",
    backgroundColor: "#B51F1F",
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 8,
    marginTop: 16,
  },
  menuButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    gap: 8,
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  orderDate: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  badgeGreen: { backgroundColor: "#DCFCE7" },
  badgeAmber: { backgroundColor: "#FEF3C7" },
  badgeRed: { backgroundColor: "#FEE2E2" },
  statusText: { fontSize: 11, fontWeight: "700" },
  textGreen: { color: "#15803D" },
  textAmber: { color: "#B45309" },
  textRed: { color: "#B91C1C" },
  itemsBox: {
    paddingVertical: 10,
    gap: 8,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  itemImage: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: "#F9FAFB",
  },
  itemName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  itemMeta: {
    fontSize: 12,
    color: "#6B7280",
  },
  itemSubtotal: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  totalLabel: {
    fontSize: 11,
    color: "#6B7280",
  },
  totalValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#B51F1F",
  },
  trackButton: {
    backgroundColor: "#B51F1F",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  trackButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});
