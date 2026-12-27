import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { formatRupiah, getMenus } from "../../services/coffeeService";
import type { CartItem, MenuItem } from "../../types/coffee";

const CATEGORIES = ["Semua", "Kopi", "Non-Kopi", "Makanan", "Lain-lain"];

export default function HomeTab() {
  const router = useRouter();

  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartVisible, setCartVisible] = useState(false);

  async function loadMenus() {
    try {
      setLoadingMenu(true);
      setMenuError("");
      const data = await getMenus();
      setMenus(data);
    } catch (error) {
      setMenuError(
        error instanceof Error ? error.message : "Gagal memuat daftar menu.",
      );
    } finally {
      setLoadingMenu(false);
    }
  }

  useEffect(() => {
    let active = true;
    getMenus()
      .then((data) => {
        if (active) {
          setMenus(data);
        }
      })
      .catch((error) => {
        if (active) {
          setMenuError(
            error instanceof Error
              ? error.message
              : "Gagal memuat daftar menu.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoadingMenu(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredMenus = useMemo(() => {
    return menus.filter((item) => {
      const matchesCategory =
        selectedCategory === "Semua" ||
        item.category?.name === selectedCategory;
      const matchesSearch = item.name
        .toLowerCase()
        .includes(search.trim().toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [menus, selectedCategory, search]);

  const totalCartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const totalCartPrice = useMemo(() => {
    return cart.reduce(
      (sum, item) => sum + item.menu.price * item.quantity,
      0,
    );
  }, [cart]);

  async function addToCart(menu: MenuItem) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCart((prev) => {
      const existing = prev.find((c) => c.menu.id === menu.id);
      if (existing) {
        return prev.map((c) =>
          c.menu.id === menu.id ? { ...c, quantity: c.quantity + 1 } : c,
        );
      }
      return [...prev, { menu, quantity: 1 }];
    });
  }

  function updateCartQuantity(menuId: number, delta: number) {
    setCart((prev) =>
      prev
        .map((c) =>
          c.menu.id === menuId ? { ...c, quantity: c.quantity + delta } : c,
        )
        .filter((c) => c.quantity > 0),
    );
  }

  function handleCheckout() {
    if (cart.length === 0) return;

    const summaryName =
      cart.length === 1
        ? `${cart[0].menu.name} x${cart[0].quantity}`
        : `${cart.length} item (${totalCartCount} menu)`;

    const serializedItems = JSON.stringify(
      cart.map((c) => ({
        id: c.menu.id,
        name: c.menu.name,
        price: c.menu.price,
        image: c.menu.image,
        quantity: c.quantity,
      })),
    );

    setCartVisible(false);
    router.push({
      pathname: "/detail-pesanan",
      params: {
        name: summaryName,
        price: formatRupiah(totalCartPrice),
        items: serializedItems,
      },
    });
  }

  return (
    <SafeAreaView style={localStyles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={localStyles.header}>
        <View style={localStyles.brandRow}>
          <Image
            source={require("../../../assets/images/logo-kedai.jpeg")}
            style={localStyles.headerLogo}
          />
          <Text style={localStyles.brandName} numberOfLines={1}>
            Kedai Tong Djajakarta
          </Text>
        </View>

        <View style={localStyles.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Keranjang"
            onPress={() => setCartVisible(true)}
            style={localStyles.cartButton}
          >
            <Text style={localStyles.cartIconText}>🛒</Text>
            <View style={localStyles.cartBadge}>
              <Text style={localStyles.cartBadgeText}>{totalCartCount}</Text>
            </View>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={localStyles.scrollView}
        contentContainerStyle={localStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={localStyles.searchWrapper}>
          <Text style={localStyles.searchIcon}>🔍</Text>
          <TextInput
            style={localStyles.searchInput}
            placeholder="Cari menu favoritmu..."
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable
              accessibilityRole="button"
              onPress={() => setSearch("")}
              hitSlop={8}
            >
              <Text style={localStyles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>

        {/* Filter Kategori */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={localStyles.categoryRow}
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <Pressable
                key={category}
                accessibilityRole="button"
                onPress={() => setSelectedCategory(category)}
                style={[
                  localStyles.categoryChip,
                  active
                    ? localStyles.categoryChipActive
                    : localStyles.categoryChipInactive,
                ]}
              >
                <Text
                  style={[
                    localStyles.categoryChipText,
                    active
                      ? localStyles.categoryChipTextActive
                      : localStyles.categoryChipTextInactive,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Jumlah Menu */}
        <Text style={localStyles.menuCountText}>
          {filteredMenus.length} menu
        </Text>

        {/* Daftar Card Menu 2 Kolom */}
        {loadingMenu ? (
          <View style={localStyles.centerState}>
            <ActivityIndicator size="large" color="#B51F1F" />
          </View>
        ) : menuError ? (
          <View style={localStyles.centerState}>
            <Text style={localStyles.emptyText}>{menuError}</Text>
            <Pressable style={localStyles.retryButton} onPress={loadMenus}>
              <Text style={localStyles.retryButtonText}>Coba Lagi</Text>
            </Pressable>
          </View>
        ) : filteredMenus.length === 0 ? (
          <View style={localStyles.centerState}>
            <Text style={localStyles.emptyText}>Menu tidak ditemukan.</Text>
          </View>
        ) : (
          <View style={localStyles.grid}>
            {filteredMenus.map((item) => {
              const cartItem = cart.find((c) => c.menu.id === item.id);
              const qty = cartItem ? cartItem.quantity : 0;

              return (
                <View key={item.id} style={localStyles.card}>
                  <View style={localStyles.cardImageWrapper}>
                    <Image
                      source={{ uri: item.image }}
                      style={localStyles.cardImage}
                      resizeMode="contain"
                    />
                  </View>

                  <Text style={localStyles.cardCategory} numberOfLines={1}>
                    {(item.category?.name || "MENU").toUpperCase()}
                  </Text>

                  <Text style={localStyles.cardTitle} numberOfLines={2}>
                    {item.name}
                  </Text>

                  <View style={localStyles.cardFooter}>
                    <View style={localStyles.pricePill}>
                      <Text style={localStyles.priceText}>
                        {formatRupiah(item.price)}
                      </Text>
                    </View>

                    {qty > 0 ? (
                      <View style={localStyles.cardStepper}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Kurangi ${item.name}`}
                          onPress={() => updateCartQuantity(item.id, -1)}
                          style={localStyles.stepperBtn}
                        >
                          <Text style={localStyles.stepperBtnText}>-</Text>
                        </Pressable>

                        <Text style={localStyles.stepperQty}>{qty}</Text>

                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Tambah ${item.name}`}
                          onPress={() => addToCart(item)}
                          style={localStyles.stepperBtn}
                        >
                          <Text style={localStyles.stepperBtnText}>+</Text>
                        </Pressable>
                      </View>
                    ) : (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Tambah ${item.name} ke keranjang`}
                        onPress={() => addToCart(item)}
                        style={localStyles.addButton}
                      >
                        <Text style={localStyles.addButtonText}>+</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Modal Keranjang */}
      <Modal
        visible={cartVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setCartVisible(false)}
      >
        <View style={localStyles.modalOverlay}>
          <View style={localStyles.modalSheet}>
            <View style={localStyles.modalHeader}>
              <Text style={localStyles.modalTitle}>Keranjang Belanja</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setCartVisible(false)}
              >
                <Text style={localStyles.modalClose}>Tutup</Text>
              </Pressable>
            </View>

            {cart.length === 0 ? (
              <View style={localStyles.emptyCartBox}>
                <Text style={localStyles.emptyCartText}>
                  Keranjang Anda masih kosong.
                </Text>
              </View>
            ) : (
              <>
                <ScrollView
                  style={localStyles.cartList}
                  showsVerticalScrollIndicator={false}
                >
                  {cart.map(({ menu, quantity }) => (
                    <View key={menu.id} style={localStyles.cartItemRow}>
                      <Image
                        source={{ uri: menu.image }}
                        style={localStyles.cartItemImage}
                        resizeMode="contain"
                      />
                      <View style={localStyles.cartItemInfo}>
                        <Text style={localStyles.cartItemName} numberOfLines={1}>
                          {menu.name}
                        </Text>
                        <Text style={localStyles.cartItemPrice}>
                          {formatRupiah(menu.price * quantity)}
                        </Text>
                      </View>
                      <View style={localStyles.qtyControls}>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => updateCartQuantity(menu.id, -1)}
                          style={localStyles.qtyBtn}
                        >
                          <Text style={localStyles.qtyBtnText}>-</Text>
                        </Pressable>
                        <Text style={localStyles.qtyValue}>{quantity}</Text>
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => updateCartQuantity(menu.id, 1)}
                          style={localStyles.qtyBtn}
                        >
                          <Text style={localStyles.qtyBtnText}>+</Text>
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </ScrollView>

                <View style={localStyles.modalFooter}>
                  <View style={localStyles.totalRow}>
                    <Text style={localStyles.totalLabel}>Total</Text>
                    <Text style={localStyles.totalPrice}>
                      {formatRupiah(totalCartPrice)}
                    </Text>
                  </View>

                  <View style={localStyles.footerButtons}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setCart([])}
                      style={localStyles.clearCartBtn}
                    >
                      <Text style={localStyles.clearCartBtnText}>
                        Kosongkan
                      </Text>
                    </Pressable>

                    <Pressable
                      accessibilityRole="button"
                      onPress={handleCheckout}
                      style={localStyles.checkoutBtn}
                    >
                      <Text style={localStyles.checkoutBtnText}>
                        Pesan Sekarang
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1.5,
    borderBottomColor: "#B51F1F",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },
  headerLogo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  brandName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    flexShrink: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cartButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#C41E22",
    borderRadius: 22,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 5,
    gap: 8,
  },
  cartIconText: {
    fontSize: 16,
    color: "#FFFFFF",
  },
  cartBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  cartBadgeText: {
    color: "#C41E22",
    fontSize: 13,
    fontWeight: "700",
  },
  scrollView: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 28,
  },
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    marginBottom: 14,
  },
  searchIcon: {
    fontSize: 15,
    marginRight: 8,
    color: "#6B7280",
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
  },
  clearText: {
    fontSize: 14,
    color: "#9CA3AF",
    paddingLeft: 8,
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingBottom: 10,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryChipActive: {
    backgroundColor: "#F59E0B",
    borderColor: "#D97706",
  },
  categoryChipInactive: {
    backgroundColor: "#FFFFFF",
    borderColor: "#374151",
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  categoryChipTextActive: {
    color: "#111827",
  },
  categoryChipTextInactive: {
    color: "#1F2937",
  },
  menuCountText: {
    textAlign: "right",
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48.3%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    padding: 12,
    marginBottom: 12,
    justifyContent: "space-between",
  },
  cardImageWrapper: {
    width: "100%",
    height: 112,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  cardCategory: {
    fontSize: 10,
    fontWeight: "700",
    color: "#6B7280",
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
    minHeight: 36,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },
  pricePill: {
    backgroundColor: "#C41E22",
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  priceText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  addButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.2,
    borderColor: "#B51F1F",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  addButtonText: {
    color: "#B51F1F",
    fontSize: 18,
    fontWeight: "500",
    lineHeight: 20,
  },
  cardStepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  stepperBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: "#B51F1F",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  stepperBtnText: {
    color: "#B51F1F",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 16,
  },
  stepperQty: {
    minWidth: 16,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
  },
  centerState: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyText: {
    color: "#6B7280",
    fontSize: 14,
  },
  retryButton: {
    marginTop: 12,
    backgroundColor: "#C41E22",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  modalClose: {
    fontSize: 14,
    fontWeight: "600",
    color: "#C41E22",
  },
  emptyCartBox: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyCartText: {
    fontSize: 14,
    color: "#6B7280",
  },
  cartList: {
    marginTop: 10,
    maxHeight: 320,
  },
  cartItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  cartItemImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: 12,
  },
  cartItemInfo: {
    flex: 1,
    marginRight: 8,
  },
  cartItemName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  cartItemPrice: {
    fontSize: 13,
    color: "#C41E22",
    fontWeight: "700",
    marginTop: 2,
  },
  qtyControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  qtyValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    minWidth: 18,
    textAlign: "center",
  },
  modalFooter: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#374151",
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: "700",
    color: "#C41E22",
  },
  footerButtons: {
    flexDirection: "row",
    gap: 10,
  },
  clearCartBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  clearCartBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  checkoutBtn: {
    flex: 2,
    backgroundColor: "#C41E22",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  checkoutBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
