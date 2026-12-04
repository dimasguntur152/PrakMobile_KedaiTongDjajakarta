
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { styles } from "../styles";

async function strongVibration() {
  for (let i = 0; i < 3; i++) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    if (i < 2) {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
}

export default function PesananBerhasil() {
  const router = useRouter();
  const { name } = useLocalSearchParams();

  async function handleBackHome() {
    await strongVibration();
    router.replace("/");
  }

  return (
    <View style={styles.successContainer}>
      <View style={styles.successIcon}>
        <Text style={styles.successIconText}>✓</Text>
      </View>

      <Text style={styles.successTitle}>Pesanan Berhasil!</Text>

      <Text style={styles.successText}>
        Pesanan {name} berhasil dibuat.
      </Text>

      <Pressable
        style={styles.successButton}
        onPress={handleBackHome}
      >
        <Text style={styles.buttonText}>Kembali ke Beranda</Text>
      </Pressable>
    </View>
  );
}
