import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { supabase } from "../lib/supabase";
import { getOrderById } from "../services/orderService";
import { menungguStyles as styles } from "../styles";
import type { OrderRecord } from "../types/order";

export default function MenungguKonfirmasiScreen() {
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
  const [cancelled, setCancelled] = useState(false);

  const handleOrderUpdate = useCallback(
    (nextOrder: OrderRecord) => {
      setOrder(nextOrder);

      if (
        nextOrder.payment_status === "dibatalkan" ||
        nextOrder.order_status === "dibatalkan"
      ) {
        setCancelled(true);
        return;
      }

      if (nextOrder.payment_status === "lunas") {
        router.replace({
          pathname: "/pantau-pesanan" as Href,
          params: {
            orderId: nextOrder.id,
            orderNumber: nextOrder.order_number,
            name: name ?? "Pesanan",
            price: price ?? "Rp 0",
            proofName: nextOrder.payment_proof_name ?? proofName ?? "Terunggah",
          },
        } as Href);
      }
    },
    [name, price, proofName, router],
  );

  useEffect(() => {
    if (!orderId) return;
    let active = true;

    const checkOrder = async () => {
      try {
        const fetched = await getOrderById(orderId);
        if (active && fetched) {
          handleOrderUpdate(fetched);
        }
      } catch {
        // Ignore transient network errors during polling
      }
    };

    checkOrder();

    const channelName = `order-payment-${orderId}-${Date.now()}-${Math.random()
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

    const interval = setInterval(checkOrder, 3000);

    return () => {
      active = false;
      clearInterval(interval);
      void supabase.removeChannel(channel);
    };
  }, [orderId, handleOrderUpdate]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerDivider} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          {cancelled ? (
            <>
              <View style={[styles.badge, styles.badgeCancel]}>
                <Text style={styles.badgeTextCancel}>DIBATALKAN</Text>
              </View>
              <Text style={styles.title}>Pembayaran Dibatalkan</Text>
              <Text style={styles.desc}>
                {order?.rejection_reason?.trim()
                  ? `Pesanan ${order?.order_number ?? orderNumber ?? ""} ditolak oleh admin. Alasan: ${order.rejection_reason.trim()}. Silakan lakukan pemesanan ulang.`
                  : `Pesanan ${order?.order_number ?? orderNumber ?? ""} dibatalkan oleh admin karena pembayaran belum sesuai. Silakan lakukan pemesanan ulang.`}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace("/(tabs)/home")}
                style={styles.homeButton}
              >
                <Text style={styles.homeButtonText}>Kembali ke Beranda</Text>
              </Pressable>
            </>
          ) : (
            <>
              <ActivityIndicator
                size="large"
                color="#B51F1F"
                style={{ marginBottom: 14 }}
              />
              <View style={[styles.badge, styles.badgePending]}>
                <Text style={styles.badgeTextPending}>
                  MENUNGGU KONFIRMASI ADMIN
                </Text>
              </View>
              <Text style={styles.title}>Menunggu Konfirmasi Pembayaran</Text>
              <Text style={styles.desc}>
                Bukti pembayaran Anda sudah dikirim. Admin Kedai Tong
                Djajakarta sedang memeriksa bukti pembayaran Anda. Halaman ini
                akan otomatis berpindah ke Pantau Pesanan setelah dikonfirmasi.
              </Text>
            </>
          )}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Detail Pengajuan Pembayaran</Text>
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
            <Text style={styles.infoLabel}>Total Bayar</Text>
            <Text style={styles.infoValue}>{price ?? "-"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Bukti Bayar</Text>
            <Text style={styles.infoValue} numberOfLines={1}>
              {proofName ?? "-"}
            </Text>
          </View>
        </View>

        {!cancelled && (
          <View style={styles.homeFooter}>
            <Text style={styles.activityHint}>
              Ingin melihat status pesanan lagi? Buka menu Aktivitas.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace("/(tabs)/home")}
              style={styles.homeButtonFull}
            >
              <Text style={styles.homeButtonText}>Kembali ke Beranda</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
