import { useFocusEffect, useRouter, type Href } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabase";
import { formatRupiah } from "../../services/coffeeService";
import { getMyOrders } from "../../services/orderService";
import { activityStyles as styles } from "../../styles";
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

    const channelName = `my-orders-${user.id}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    const channel = supabase
      .channel(channelName)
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
      void supabase.removeChannel(channel);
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
