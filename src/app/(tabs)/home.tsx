import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { validateMenuData } from "../../services/coffeePromise";
import { formatRupiah, getMenus } from "../../services/coffeeService";
import { homeStyles as localStyles } from "../../styles";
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
      const rawData = await getMenus();
      const validData = await validateMenuData(rawData);
      setMenus(validData);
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
      .then((data) => validateMenuData(data))
      .then((validMenus) => {
        if (active) {
          setMenus(validMenus);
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

  function addToCart(menu: MenuItem) {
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
        keyboardShouldPersistTaps="handled"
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
