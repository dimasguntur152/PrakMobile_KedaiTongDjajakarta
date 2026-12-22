import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";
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
  const { session, loading } = useAuth();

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
        <Stack.Screen
          name="login"
          options={{ headerShown: false }}
        />
      </Stack.Protected>

      <Stack.Protected guard={!!session}>
        <Stack.Screen
          name="index"
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="detail-pesanan"
          options={{ headerShown: false }}
        />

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

        <Stack.Screen
          name="demo"
          options={{ headerShown: false }}
        />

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