import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import {
  ensureNotificationPermission,
  scheduleOrderSuccessNotification,
  setupNotificationChannel,
} from "../lib/notifications";
import { supabase } from "../lib/supabase";
import { getOrderById } from "../services/orderService";
import { pantauStyles as styles } from "../styles";
import type { OrderRecord, OrderStatus } from "../types/order";

export default function PantauPesananScreen() {
  const router = useRouter();
  const { orderId, orderNumber, name, price, proofName } =
    useLocalSearchParams<{
      orderId?: string;
      orderNumber?: string;
      name?: string;
      price?: string;
      proofName?: string;
    }>();

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const completedRef = useRef(false);

  const handleOrderUpdate = useCallback(
    async (nextOrder: OrderRecord) => {
      setOrder(nextOrder);

      if (nextOrder.order_status === "selesai" && !completedRef.current) {
        completedRef.current = true;

        const granted = await ensureNotificationPermission();
        if (granted) {
          await setupNotificationChannel();
          await scheduleOrderSuccessNotification(String(name ?? "Pesanan"));
        }

        router.replace({
          pathname: "/pesanan-berhasil",
          params: {
            name: name ?? nextOrder.order_number,
          },
        });
      }
    },
    [name, router],
  );

  useEffect(() => {
    if (!orderId) return;
    let active = true;

    const fetchOrder = async () => {
      try {
        const fetched = await getOrderById(orderId);
        if (active && fetched) {
          handleOrderUpdate(fetched);
        }
      } catch {
        // Ignore transient network errors during polling
      }
    };

    fetchOrder();

    const channelName = `order-status-${orderId}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${orderId}`,
        },
        (payload) => {
          if (active && payload.new) {
            handleOrderUpdate(payload.new as OrderRecord);
          }
        },
      )
      .subscribe();

    const interval = setInterval(fetchOrder, 3000);

    return () => {
      active = false;
      clearInterval(interval);
      void supabase.removeChannel(channel);
    };
  }, [orderId, handleOrderUpdate]);

  const status: OrderStatus = order?.order_status ?? "diproses";
  const isReadyToPickup = status === "siap_diambil";
  const isCancelled = status === "dibatalkan";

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
          {!isReadyToPickup && !isCancelled && (
            <ActivityIndicator
              size="large"
              color="#B51F1F"
              style={{ marginBottom: 12 }}
            />
          )}

          <View
            style={[
              styles.statusBadge,
              isCancelled
                ? styles.statusBadgeCancel
                : isReadyToPickup
                  ? styles.statusBadgeReady
                  : styles.statusBadgePending,
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                isCancelled
                  ? styles.statusBadgeTextCancel
                  : isReadyToPickup
                    ? styles.statusBadgeTextReady
                    : styles.statusBadgeTextPending,
              ]}
            >
              {isCancelled
                ? "DIBATALKAN"
                : isReadyToPickup
                  ? "SUDAH SIAP DIAMBIL"
                  : "BELUM SELESAI (SEDANG DIPROSES)"}
            </Text>
          </View>

          <Text style={styles.statusTitle}>
            {isCancelled
              ? "Pesanan Dibatalkan"
              : isReadyToPickup
                ? "Pesanan Anda Sudah Siap Diambil!"
                : "Pesanan Anda Sedang Diproses"}
          </Text>

          <Text style={styles.statusDesc}>
            {isCancelled
              ? "Pesanan Anda dibatalkan oleh admin kedai."
              : isReadyToPickup
                ? "Silakan ambil pesanan Anda di kasir Kedai Tong Djajakarta. Halaman ini akan otomatis berpindah ke Pesanan Berhasil setelah admin menyelesaikan pesanan."
                : "Pembayaran telah dikonfirmasi lunas. Mohon tunggu, kedai sedang menyiapkan pesanan pickup Anda."}
          </Text>

          {isCancelled && (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace("/(tabs)/home")}
              style={styles.homeButton}
            >
              <Text style={styles.buttonText}>Kembali ke Beranda</Text>
            </Pressable>
          )}
        </View>

        {/* Ringkasan Pemesanan */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Ringkasan Pesanan</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nomor Pesanan</Text>
            <Text style={styles.infoValue}>
              {order?.order_number ?? orderNumber ?? "-"}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Pesanan</Text>
            <Text style={styles.infoValue}>{name ?? "-"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Total Dibayar</Text>
            <Text style={styles.infoValue}>{price ?? "-"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status Pembayaran</Text>
            <Text style={styles.infoValue}>
              {order?.payment_status === "lunas"
                ? "Lunas"
                : order?.payment_status === "dibatalkan"
                  ? "Dibatalkan"
                  : "Menunggu Konfirmasi"}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Bukti Pembayaran</Text>
            <Text style={styles.infoValue} numberOfLines={1}>
              {proofName ?? order?.payment_proof_name ?? "Terunggah"}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Metode</Text>
            <Text style={styles.infoValue}>Pickup (Ambil di Kedai)</Text>
          </View>
        </View>

        {!isCancelled && (
          <View style={styles.homeFooter}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace("/(tabs)/home")}
              style={styles.homeButtonFull}
            >
              <Text style={styles.buttonText}>Kembali ke Beranda</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
