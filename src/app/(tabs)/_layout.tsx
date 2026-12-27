import { Tabs } from "expo-router";
import { Text } from "react-native";

const tabIcons: Record<string, string> = {
  home: "⌂",
  activity: "◷",
  profile: "👤",
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#B51F1F",
        tabBarInactiveTintColor: "#8A7566",
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          height: 66,
          paddingTop: 7,
          paddingBottom: 7,
          backgroundColor: "#FFFDF9",
          borderTopColor: "#F0B35B",
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
        tabBarIcon: ({ color }) => (
          <Text style={{ color, fontSize: 21, lineHeight: 25 }}>
            {tabIcons[route.name]}
          </Text>
        ),
      })}
    >
      <Tabs.Screen name="home" options={{ title: "Beranda" }} />
      <Tabs.Screen name="activity" options={{ title: "Aktivitas" }} />
      <Tabs.Screen name="profile" options={{ title: "Profil" }} />
    </Tabs>
  );
}