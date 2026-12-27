import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ActivityTab() {
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF4E6" }} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ padding: 24, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={{ fontSize: 27, fontWeight: "bold", color: "#B51F1F" }}>
          Aktivitas
        </Text>
        <Text style={{ fontSize: 15, color: "#6B3A24", marginTop: 6 }}>
          Pesanan
        </Text>

        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderWidth: 1,
            borderColor: "#F0B35B",
            borderRadius: 10,
            padding: 18,
            marginTop: 22,
          }}
        >
          <Text style={{ fontSize: 17, fontWeight: "bold", color: "#4A2415" }}>
            Alur pesanan
          </Text>
          <Text style={{ fontSize: 14, lineHeight: 21, color: "#6B3A24", marginTop: 8 }}>
            Pilih minuman dari menu untuk melihat detail, konfirmasi pesanan,
            lalu menerima notifikasi saat pesanan berhasil.
          </Text>
          <Text style={{ fontSize: 13, lineHeight: 19, color: "#777777", marginTop: 12 }}>
            Riwayat pesanan belum disimpan sebagai daftar aktivitas di aplikasi.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/")}
            style={{
              alignSelf: "flex-start",
              backgroundColor: "#B51F1F",
              paddingVertical: 11,
              paddingHorizontal: 18,
              borderRadius: 8,
              marginTop: 18,
            }}
          >
            <Text style={{ color: "#FFFFFF", fontSize: 14, fontWeight: "bold" }}>
              Lihat Menu
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}