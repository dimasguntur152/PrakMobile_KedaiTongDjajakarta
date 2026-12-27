import * as Notifications from "expo-notifications";
import { Stack, useRouter, type Href } from "expo-router";
import { useEffect, useRef } from "react";
import { ActivityIndicator, Platform, View } from "react-native";

import { AuthProvider, useAuth } from "../contexts/AuthContext";

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

function RootNavigator() {
  const router = useRouter();
  const { session, loading } = useAuth();

  // Mencegah satu notifikasi diproses dua kali.
  const handledNotifications = useRef(new Set<string>());

  useEffect(() => {
    if (loading || Platform.OS === "web") {
      return;
    }

    function handleNotificationResponse(
      response: Notifications.NotificationResponse,
    ) {
      // Jika pengguna belum login, biarkan route guard menampilkan login.
      // Respons terakhir akan diperiksa kembali setelah status login berubah.
      if (!session) {
        router.replace("/login");
        return;
      }

      const notificationId = response.notification.request.identifier;

      if (handledNotifications.current.has(notificationId)) {
        return;
      }

      handledNotifications.current.add(notificationId);

      const data = response.notification.request.content.data as {
        screen?: unknown;
        section?: unknown;
        name?: unknown;
      };

      const screen = typeof data.screen === "string" ? data.screen : "/";

      console.log("Notifikasi diketuk:", data);

      if (screen === "/" || screen === "/index") {
        router.push({
          pathname: "/",
          params: data.section === "menu" ? { section: "menu" } : {},
        });
        return;
      }

      if (screen === "/pesanan-berhasil") {
        router.push({
          pathname: "/pesanan-berhasil",
          params: typeof data.name === "string" ? { name: data.name } : {},
        });
        return;
      }

      router.push(screen as Href);
    }

    // 1. Mendeteksi notifikasi ketika aplikasi sedang terbuka.
    const receivedSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log("Notifikasi diterima:", notification.request.content.data);
      },
    );

    // 2. Mendeteksi ketika pengguna mengetuk notifikasi.
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener(
        handleNotificationResponse,
      );

    // 3. Memeriksa notifikasi yang membuka aplikasi dari kondisi tertutup.
    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (response) {
          handleNotificationResponse(response);
        }
      })
      .catch((error) => {
        console.log("Gagal memeriksa notifikasi terakhir:", error);
      });

    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, [loading, session, router]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="index" options={{ headerShown: false }} />

        <Stack.Screen name="detail-pesanan" options={{ headerShown: false }} />

        <Stack.Screen
          name="lokasi-kedai"
          options={{
            title: "Peta Lokasi Kedai",
            headerBackTitle: "Back",
          }}
        />

        <Stack.Screen
          name="pesanan-berhasil"
          options={{ headerShown: false }}
        />

        <Stack.Screen name="demo" options={{ headerShown: false }} />

        <Stack.Screen
          name="push"
          options={{
            title: "Push Token",
            headerBackTitle: "Back",
          }}
        />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
