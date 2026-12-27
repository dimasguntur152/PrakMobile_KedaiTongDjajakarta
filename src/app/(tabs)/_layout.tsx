import { Tabs } from "expo-router";
import { SymbolView, type SFSymbol } from "expo-symbols";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const tabSymbols: Record<string, { active: SFSymbol; inactive: SFSymbol }> = {
  home: { active: "house.fill", inactive: "house" },
  activity: { active: "clock.fill", inactive: "clock" },
  profile: { active: "person.fill", inactive: "person" },
};

const tabFallbackIcons: Record<string, string> = {
  home: "⌂",
  activity: "◷",
  profile: "👤",
};

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 12);

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#B51F1F",
        tabBarInactiveTintColor: "#6B7280",
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          height: 58 + bottomPadding,
          paddingTop: 8,
          paddingBottom: bottomPadding,
          backgroundColor: "#FFFFFF",
          borderTopWidth: 1.5,
          borderTopColor: "#B51F1F",
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
          marginTop: 2,
        },
        tabBarIcon: ({ color, focused }) => {
          const symbol = tabSymbols[route.name];
          return (
            <View
              style={{
                width: 36,
                height: 28,
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: focused ? "#FEF2F2" : "transparent",
              }}
            >
              <SymbolView
                name={focused ? symbol.active : symbol.inactive}
                size={21}
                tintColor={color}
                fallback={
                  <Text
                    style={{
                      color,
                      fontSize: 19,
                      lineHeight: 22,
                      width: 28,
                      textAlign: "center",
                    }}
                  >
                    {tabFallbackIcons[route.name]}
                  </Text>
                }
              />
            </View>
          );
        },
      })}
    >
      <Tabs.Screen name="home" options={{ title: "Beranda" }} />
      <Tabs.Screen name="activity" options={{ title: "Aktivitas" }} />
      <Tabs.Screen name="profile" options={{ title: "Profil" }} />
    </Tabs>
  );
}
