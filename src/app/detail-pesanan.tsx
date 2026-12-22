import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

import {
  ensureNotificationPermission,
  scheduleOrderSuccessNotification,
  setupNotificationChannel,
} from "../lib/notifications";
import { styles } from "../styles";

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
  const { name, price } = useLocalSearchParams();

  async function handleConfirm() {
    await strongVibration();

    await Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success,
    );

    const granted = await ensureNotificationPermission();
    if (granted) {
      await setupNotificationChannel();
      await scheduleOrderSuccessNotification(String(name ?? "Minuman"));
    }

    router.push({
      pathname: "/pesanan-berhasil",
      params: {
        name: name,
      },
    });
  }

  return (
    <View style={styles.detailContainer}>
      <View style={styles.detailCard}>
        <Text style={styles.detailTitle}>Detail Pesanan</Text>

        <Text style={styles.detailName}>{name}</Text>

        <Text style={styles.detailPrice}>{price}</Text>

        <View style={styles.detailButtonRow}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Kembali</Text>
          </Pressable>

          <Pressable
            style={styles.confirmButton}
            onPress={handleConfirm}
          >
            <Text style={styles.buttonText}>Konfirmasi</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}