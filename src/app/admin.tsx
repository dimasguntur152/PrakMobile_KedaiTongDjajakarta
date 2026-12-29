import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  ensureNotificationPermission,
  scheduleNewOrderAdminNotification,
  setupNotificationChannel,
} from "../lib/notifications";
import { supabase } from "../lib/supabase";
import {
  deleteMenuAdmin,
  formatRupiah,
  getAllMenusForAdmin,
  saveMenuAdmin,
  toggleMenuStatus,
} from "../services/coffeeService";
import { getAllOrders, updateOrderStatuses } from "../services/orderService";
import { adminStyles as styles } from "../styles";
import type { MenuItem } from "../types/coffee";
import type { OrderRecord, OrderStatus } from "../types/order";

type AdminTab = "status" | "menu" | "orders";

const CATEGORY_LIST = [
  { id: 1, name: "Kopi" },
  { id: 2, name: "Non-Kopi" },
  { id: 3, name: "Makanan" },
  { id: 4, name: "Lain-lain" },
];

export default function AdminPanelScreen() {
  const router = useRouter();
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const initialTab: AdminTab =
    tab === "status" || tab === "menu" || tab === "orders" ? tab : "status";
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [prevTabParam, setPrevTabParam] = useState<string | undefined>(tab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const notifiedOrderIdsRef = useRef<Set<string>>(new Set());

  if (tab !== prevTabParam) {
    setPrevTabParam(tab);
    if (tab === "status" || tab === "menu" || tab === "orders") {
      setActiveTab(tab);
      setMobileMenuOpen(false);
    }
  }

  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuSearch, setMenuSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");

  // Modal tambah/edit menu
  const [menuModalVisible, setMenuModalVisible] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);
  const [formName, setFormName] = useState("");
  const [formCategoryId, setFormCategoryId] = useState(1);
  const [formPrice, setFormPrice] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formImage, setFormImage] = useState("");
  const [savingMenu, setSavingMenu] = useState(false);

  // Modal detail pesanan & bukti bayar
  const [detailOrder, setDetailOrder] = useState<OrderRecord | null>(null);
  const [proofOrder, setProofOrder] = useState<OrderRecord | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [menuList, orderList] = await Promise.all([
        getAllMenusForAdmin(),
        getAllOrders().catch(() => []),
      ]);
      setMenus(menuList);
      setOrders(orderList);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    if (Platform.OS !== "web") {
      ensureNotificationPermission()
        .then((granted) => (granted ? setupNotificationChannel() : undefined))
        .catch(() => {});
    }

    const channelSuffix = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    const ordersChannel = supabase
      .channel(`admin-orders-realtime-${channelSuffix}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload) => {
          getAllOrders()
            .then(setOrders)
            .catch(() => {});

          const newOrder = payload.new as Partial<OrderRecord> | null;
          if (
            payload.eventType === "INSERT" &&
            newOrder?.id &&
            !notifiedOrderIdsRef.current.has(newOrder.id)
          ) {
            notifiedOrderIdsRef.current.add(newOrder.id);
            const orderNumber = newOrder.order_number ?? "Baru";
            const customerName = newOrder.customer_name ?? "Customer";

            void (async () => {
              if (Platform.OS === "web") return;
              const granted = await ensureNotificationPermission();
              if (granted) {
                await setupNotificationChannel();
                await scheduleNewOrderAdminNotification(
                  orderNumber,
                  customerName,
                );
              }
            })().catch(() => {});
          }
        },
      )
      .subscribe();

    const menusChannel = supabase
      .channel(`admin-menus-realtime-${channelSuffix}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "menus" },
        () => {
          getAllMenusForAdmin()
            .then(setMenus)
            .catch(() => {});
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(ordersChannel);
      void supabase.removeChannel(menusChannel);
    };
  }, [loadData]);

  async function handleSignOut() {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await supabase.auth.signOut();
    router.replace("/login");
  }

  // Statistik Menu
  const totalMenus = menus.length;
  const availableMenus = useMemo(
    () => menus.filter((m) => m.status === "active").length,
    [menus],
  );
  const outOfStockMenus = totalMenus - availableMenus;

  // Filter Menu & Pesanan
  const filteredMenus = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    if (!q) return menus;
    return menus.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category?.name?.toLowerCase().includes(q),
    );
  }, [menus, menuSearch]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_email.toLowerCase().includes(q),
    );
  }, [orders, orderSearch]);

  // Aksi Kelola Menu
  function openAddMenuModal() {
    setEditingMenu(null);
    setFormName("");
    setFormCategoryId(1);
    setFormPrice("");
    setFormDesc("");
    setFormImage("");
    setMenuModalVisible(true);
  }

  function openEditMenuModal(item: MenuItem) {
    setEditingMenu(item);
    setFormName(item.name);
    setFormCategoryId(item.category_id);
    setFormPrice(String(item.price));
    setFormDesc(item.description || "");
    setFormImage(item.image || "");
    setMenuModalVisible(true);
  }

  async function handleSaveMenu() {
    if (!formName.trim() || !formPrice.trim()) {
      Alert.alert("Data Belum Lengkap", "Nama menu dan harga wajib diisi.");
      return;
    }

    try {
      setSavingMenu(true);
      await saveMenuAdmin({
        id: editingMenu?.id,
        category_id: formCategoryId,
        name: formName.trim(),
        description: formDesc.trim(),
        price: Number(formPrice) || 0,
        image:
          formImage.trim() ||
          "https://res.cloudinary.com/wezbgh2i/image/upload/v1794285299/Americano.webp",
        status: editingMenu?.status ?? "active",
      });
      setMenuModalVisible(false);
      await loadData();
    } catch (error) {
      Alert.alert(
        "Gagal Menyimpan",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setSavingMenu(false);
    }
  }

  async function handleToggleMenu(item: MenuItem) {
    try {
      await toggleMenuStatus(item.id, item.status);
      await loadData();
    } catch (error) {
      Alert.alert(
        "Gagal Mengubah Status",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    }
  }

  function handleDeleteMenu(item: MenuItem) {
    Alert.alert("Hapus Menu", `Yakin ingin menghapus "${item.name}"?`, [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteMenuAdmin(item.id);
            await loadData();
          } catch (error) {
            Alert.alert(
              "Gagal Menghapus",
              error instanceof Error ? error.message : "Terjadi kesalahan.",
            );
          }
        },
      },
    ]);
  }

  // Aksi Kelola Pesanan
  function openProofModal(order: OrderRecord) {
    setRejectReason(order.rejection_reason ?? "");
    setProofOrder(order);
  }

  function closeProofModal() {
    setProofOrder(null);
    setRejectReason("");
  }

  async function handleConfirmPayment(order: OrderRecord) {
    try {
      setUpdatingOrderId(order.id);
      await updateOrderStatuses(order.id, {
        payment_status: "lunas",
        order_status: "diproses",
      });
      closeProofModal();
      await loadData();
    } catch (error) {
      Alert.alert(
        "Gagal Konfirmasi",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  async function handleRejectPayment(order: OrderRecord, reason: string) {
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      Alert.alert(
        "Alasan Penolakan Diperlukan",
        "Tuliskan informasi alasan penolakan agar customer mengetahuinya.",
      );
      return;
    }

    try {
      setUpdatingOrderId(order.id);
      const updated = await updateOrderStatuses(order.id, {
        payment_status: "dibatalkan",
        order_status: "dibatalkan",
        rejection_reason: trimmedReason,
      });
      closeProofModal();
      await loadData();
      if (!("rejection_reason" in updated)) {
        Alert.alert(
          "Pesanan Ditolak",
          "Pesanan berhasil ditolak, namun kolom 'rejection_reason' belum ada di tabel orders Supabase sehingga alasan penolakan belum tersimpan untuk customer.",
        );
      }
    } catch (error) {
      Alert.alert(
        "Gagal Menolak Pembayaran",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  async function handleChangeOrderStatus(
    order: OrderRecord,
    nextStatus: OrderStatus,
  ) {
    try {
      setUpdatingOrderId(order.id);
      await updateOrderStatuses(order.id, {
        order_status: nextStatus,
        ...(nextStatus === "dibatalkan"
          ? { payment_status: "dibatalkan" }
          : {}),
      });
      await loadData();
    } catch (error) {
      Alert.alert(
        "Gagal Memperbarui Status",
        error instanceof Error ? error.message : "Terjadi kesalahan.",
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  function formatOrderSummary(order: OrderRecord): string {
    if (!Array.isArray(order.items) || order.items.length === 0) {
      return "-";
    }
    return order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ");
  }

  function selectTab(tab: AdminTab) {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  }

  const navItems: { key: AdminTab; label: string; icon: string }[] = [
    { key: "status", label: "Status menu", icon: "📈" },
    { key: "menu", label: "Kelola menu", icon: "🍴" },
    { key: "orders", label: "Kelola pesanan", icon: "🧾" },
  ];

  const pageTitle =
    activeTab === "status"
      ? "Status menu"
      : activeTab === "menu"
        ? "Kelola menu"
        : "Kelola pesanan";

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={isDesktop ? styles.desktopShell : styles.mobileShell}>
        {/* Sidebar Desktop */}
        {isDesktop ? (
          <View style={styles.sidebar}>
            <View>
              <View style={styles.sidebarBrand}>
                <Image
                  source={require("../../assets/images/logo-kedai.jpeg")}
                  style={styles.brandLogo}
                />
                <View>
                  <Text style={styles.brandTitle}>Kedai Tong</Text>
                  <Text style={styles.brandSub}>ADMIN PANEL</Text>
                </View>
              </View>

              <View style={styles.navList}>
                {navItems.map((item) => {
                  const active = activeTab === item.key;
                  return (
                    <Pressable
                      key={item.key}
                      onPress={() => selectTab(item.key)}
                      style={[
                        styles.navItem,
                        active && styles.navItemActive,
                      ]}
                    >
                      <Text style={styles.navIcon}>{item.icon}</Text>
                      <Text
                        style={[
                          styles.navLabel,
                          active && styles.navLabelActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Pressable onPress={handleSignOut} style={styles.sidebarLogout}>
              <Text style={styles.sidebarLogoutText}>Keluar</Text>
            </Pressable>
          </View>
        ) : (
          /* Top Bar Tablet & HP */
          <View style={styles.mobileHeaderWrapper}>
            <View style={styles.mobileHeader}>
              <View style={styles.mobileBrand}>
                <Image
                  source={require("../../assets/images/logo-kedai.jpeg")}
                  style={styles.brandLogoSmall}
                />
                <View>
                  <Text style={styles.brandTitleSmall}>
                    Kedai Tong Djajakarta
                  </Text>
                  <Text style={styles.brandSub}>ADMIN PANEL</Text>
                </View>
              </View>

              <View style={styles.mobileHeaderActions}>
                <Pressable
                  onPress={() => setMobileMenuOpen((prev) => !prev)}
                  style={styles.hamburgerBtn}
                >
                  <Text style={styles.hamburgerText}>
                    {mobileMenuOpen ? "✕" : "≡"}
                  </Text>
                </Pressable>
                <Pressable onPress={handleSignOut} style={styles.logoutIconBtn}>
                  <Text style={styles.logoutIconText}>Keluar</Text>
                </Pressable>
              </View>
            </View>

            {mobileMenuOpen && (
              <View style={styles.mobileDropdown}>
                {navItems.map((item) => {
                  const active = activeTab === item.key;
                  return (
                    <Pressable
                      key={item.key}
                      onPress={() => selectTab(item.key)}
                      style={[
                        styles.navItem,
                        active && styles.navItemActive,
                      ]}
                    >
                      <Text style={styles.navIcon}>{item.icon}</Text>
                      <Text
                        style={[
                          styles.navLabel,
                          active && styles.navLabelActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        )}

        {/* Main Content */}
        <View style={styles.mainArea}>
          {isDesktop && (
            <View style={styles.desktopTopBar}>
              <Text style={styles.desktopTopBarTitle}>{pageTitle}</Text>
            </View>
          )}

          {loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color="#B51F1F" />
            </View>
          ) : (
            <ScrollView
              style={styles.mainScroll}
              contentContainerStyle={styles.mainContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* TAB 1: STATUS MENU */}
              {activeTab === "status" && (
                <View>
                  <Text style={styles.eyebrow}>STATUS MENU</Text>
                  <Text style={styles.heading}>Kondisi Menu Saat Ini</Text>
                  <Text style={styles.subheading}>
                    Pantau menu tersedia dan yang sedang habis.
                  </Text>

                  <View
                    style={[
                      styles.statsRow,
                      !isDesktop && width < 520 && styles.statsCol,
                    ]}
                  >
                    <View style={styles.statCard}>
                      <Text style={styles.statLabel}>Jumlah menu</Text>
                      <Text style={styles.statValue}>{totalMenus}</Text>
                      <Text style={styles.statHint}>Menu terdaftar</Text>
                    </View>

                    <View style={styles.statCard}>
                      <Text style={styles.statLabel}>Menu tersedia</Text>
                      <Text style={[styles.statValue, { color: "#15803D" }]}>
                        {availableMenus}
                      </Text>
                      <Text style={styles.statHint}>Siap dipesan</Text>
                    </View>

                    <View style={styles.statCard}>
                      <Text style={styles.statLabel}>Menu habis</Text>
                      <Text style={[styles.statValue, { color: "#B51F1F" }]}>
                        {outOfStockMenus}
                      </Text>
                      <Text style={styles.statHint}>Perlu diperbarui</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* TAB 2: KELOLA MENU */}
              {activeTab === "menu" && (
                <View>
                  <View style={styles.headerActionRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.eyebrow}>DATA PRODUK</Text>
                      <Text style={styles.heading}>Kelola Menu</Text>
                      <Text style={styles.subheading}>
                        Tambah, ubah, dan perbarui status menu.
                      </Text>
                    </View>
                    <Pressable
                      onPress={openAddMenuModal}
                      style={styles.addMenuBtn}
                    >
                      <Text style={styles.addMenuBtnText}>+ Tambah menu</Text>
                    </Pressable>
                  </View>

                  <View style={styles.panelCard}>
                    <View style={styles.panelHeaderRow}>
                      <View>
                        <Text style={styles.panelTitle}>Daftar produk</Text>
                        <Text style={styles.panelSub}>
                          {filteredMenus.length} menu terdaftar
                        </Text>
                      </View>
                      <TextInput
                        style={styles.searchInput}
                        placeholder="Cari menu"
                        value={menuSearch}
                        onChangeText={setMenuSearch}
                      />
                    </View>

                    {filteredMenus.map((item) => {
                      const isActive = item.status === "active";
                      return (
                        <View key={item.id} style={styles.listRow}>
                          <Image
                            source={{ uri: item.image }}
                            style={styles.menuThumb}
                            resizeMode="contain"
                          />
                          <View style={{ flex: 1, marginRight: 8 }}>
                            <Text style={styles.rowTitle}>{item.name}</Text>
                            <Text style={styles.rowSub}>
                              {item.category?.name ?? "-"} •{" "}
                              {formatRupiah(item.price)}
                            </Text>
                          </View>

                          <View
                            style={[
                              styles.pill,
                              isActive ? styles.pillGreen : styles.pillRed,
                            ]}
                          >
                            <Text
                              style={[
                                styles.pillText,
                                isActive
                                  ? styles.pillTextGreen
                                  : styles.pillTextRed,
                              ]}
                            >
                              {isActive ? "Tersedia" : "Habis"}
                            </Text>
                          </View>

                          <View style={styles.iconActions}>
                            <Pressable
                              onPress={() => handleToggleMenu(item)}
                              style={styles.smallIconBtn}
                            >
                              <Text style={styles.smallIconText}>⇄</Text>
                            </Pressable>
                            <Pressable
                              onPress={() => openEditMenuModal(item)}
                              style={styles.smallIconBtn}
                            >
                              <Text style={styles.smallIconText}>✎</Text>
                            </Pressable>
                            <Pressable
                              onPress={() => handleDeleteMenu(item)}
                              style={styles.smallIconBtn}
                            >
                              <Text
                                style={[
                                  styles.smallIconText,
                                  { color: "#B51F1F" },
                                ]}
                              >
                                🗑
                              </Text>
                            </Pressable>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* TAB 3: KELOLA PESANAN */}
              {activeTab === "orders" && (
                <View>
                  <View style={styles.headerActionRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.eyebrow}>OPERASIONAL</Text>
                      <Text style={styles.heading}>Kelola Pesanan</Text>
                      <Text style={styles.subheading}>
                        Periksa bukti pembayaran dan perbarui status pesanan.
                      </Text>
                    </View>
                  </View>

                  <View style={styles.panelCard}>
                    <View style={styles.panelHeaderRow}>
                      <View>
                        <Text style={styles.panelTitle}>Daftar pesanan</Text>
                        <Text style={styles.panelSub}>
                          {filteredOrders.length} pesanan • diperbarui otomatis
                        </Text>
                      </View>
                      <TextInput
                        style={styles.searchInput}
                        placeholder="Cari nomor atau customer"
                        value={orderSearch}
                        onChangeText={setOrderSearch}
                      />
                    </View>

                    {filteredOrders.length === 0 ? (
                      <Text style={styles.emptyOrdersText}>
                        Belum ada pesanan masuk.
                      </Text>
                    ) : (
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={true}
                      >
                        <View style={styles.tableWrapper}>
                          {/* Table Header */}
                          <View style={styles.tableHeaderRow}>
                            <Text style={[styles.th, styles.colPesanan]}>
                              PESANAN
                            </Text>
                            <Text style={[styles.th, styles.colCustomer]}>
                              CUSTOMER
                            </Text>
                            <Text style={[styles.th, styles.colRingkasan]}>
                              RINGKASAN
                            </Text>
                            <Text style={[styles.th, styles.colTotal]}>
                              TOTAL
                            </Text>
                            <Text style={[styles.th, styles.colBukti]}>
                              BUKTI BAYAR
                            </Text>
                            <Text style={[styles.th, styles.colPembayaran]}>
                              PEMBAYARAN
                            </Text>
                            <Text style={[styles.th, styles.colStatus]}>
                              STATUS
                            </Text>
                            <Text style={[styles.th, styles.colAksi]}>
                              AKSI
                            </Text>
                          </View>

                          {/* Table Rows */}
                          {filteredOrders.map((order) => {
                            const isBusy = updatingOrderId === order.id;
                            return (
                              <View key={order.id} style={styles.tableRow}>
                                {/* PESANAN */}
                                <View style={styles.colPesanan}>
                                  <Text style={styles.orderNumber}>
                                    {order.order_number}
                                  </Text>
                                  <Text style={styles.orderMethod}>
                                    Ambil di Kedai
                                  </Text>
                                </View>

                                {/* CUSTOMER */}
                                <View style={styles.colCustomer}>
                                  <Text
                                    style={styles.orderCustomer}
                                    numberOfLines={1}
                                  >
                                    {order.customer_name}
                                  </Text>
                                  <Text
                                    style={styles.orderEmail}
                                    numberOfLines={1}
                                  >
                                    {order.customer_email}
                                  </Text>
                                </View>

                                {/* RINGKASAN */}
                                <View style={styles.colRingkasan}>
                                  <Text
                                    style={styles.orderSummaryCell}
                                    numberOfLines={2}
                                  >
                                    {formatOrderSummary(order)}
                                  </Text>
                                  <Pressable
                                    onPress={() => setDetailOrder(order)}
                                  >
                                    <Text style={styles.linkBadgeText}>
                                      Lihat detail
                                    </Text>
                                  </Pressable>
                                </View>

                                {/* TOTAL */}
                                <View style={styles.colTotal}>
                                  <Text style={styles.orderTotal}>
                                    {formatRupiah(Number(order.total_amount))}
                                  </Text>
                                </View>

                                {/* BUKTI BAYAR */}
                                <View style={styles.colBukti}>
                                  <Pressable
                                    onPress={() => openProofModal(order)}
                                    style={styles.proofBadge}
                                  >
                                    <Text style={styles.proofBadgeText}>
                                      Lihat bukti
                                    </Text>
                                  </Pressable>
                                </View>

                                {/* PEMBAYARAN */}
                                <View style={styles.colPembayaran}>
                                  <View
                                    style={[
                                      styles.pill,
                                      order.payment_status === "lunas"
                                        ? styles.pillGreen
                                        : order.payment_status === "dibatalkan"
                                          ? styles.pillRed
                                          : styles.pillAmber,
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        styles.pillText,
                                        order.payment_status === "lunas"
                                          ? styles.pillTextGreen
                                          : order.payment_status === "dibatalkan"
                                            ? styles.pillTextRed
                                            : styles.pillTextAmber,
                                      ]}
                                    >
                                      {order.payment_status === "lunas"
                                        ? "Lunas"
                                        : order.payment_status === "dibatalkan"
                                          ? "Ditolak"
                                          : "Menunggu"}
                                    </Text>
                                  </View>
                                </View>

                                {/* STATUS */}
                                <View style={styles.colStatus}>
                                  <View
                                    style={[
                                      styles.pill,
                                      order.order_status === "selesai" ||
                                      order.order_status === "siap_diambil"
                                        ? styles.pillGreen
                                        : order.order_status === "dibatalkan"
                                          ? styles.pillRed
                                          : styles.pillAmber,
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        styles.pillText,
                                        order.order_status === "selesai" ||
                                        order.order_status === "siap_diambil"
                                          ? styles.pillTextGreen
                                          : order.order_status === "dibatalkan"
                                            ? styles.pillTextRed
                                            : styles.pillTextAmber,
                                      ]}
                                    >
                                      {order.order_status ===
                                      "menunggu_konfirmasi"
                                        ? "Menunggu"
                                        : order.order_status === "diproses"
                                          ? "Diproses"
                                          : order.order_status ===
                                              "siap_diambil"
                                            ? "Siap Diambil"
                                            : order.order_status === "selesai"
                                              ? "Selesai"
                                              : "Dibatalkan"}
                                    </Text>
                                  </View>
                                </View>

                                {/* AKSI */}
                                <View style={styles.colAksi}>
                                  {order.payment_status ===
                                    "menunggu_konfirmasi" && (
                                    <Pressable
                                      onPress={() => openProofModal(order)}
                                      style={styles.actionBtnAmber}
                                    >
                                      <Text style={styles.actionBtnText}>
                                        Verifikasi
                                      </Text>
                                    </Pressable>
                                  )}

                                  {order.payment_status === "lunas" &&
                                    order.order_status === "diproses" && (
                                      <View style={styles.tableActionGroup}>
                                        <Pressable
                                          disabled={isBusy}
                                          onPress={() =>
                                            handleChangeOrderStatus(
                                              order,
                                              "siap_diambil",
                                            )
                                          }
                                          style={[
                                            styles.actionBtnAmber,
                                            isBusy && { opacity: 0.6 },
                                          ]}
                                        >
                                          <Text style={styles.actionBtnText}>
                                            Siap Diambil
                                          </Text>
                                        </Pressable>
                                        <Pressable
                                          disabled={isBusy}
                                          onPress={() =>
                                            handleChangeOrderStatus(
                                              order,
                                              "selesai",
                                            )
                                          }
                                          style={[
                                            styles.actionBtnPrimary,
                                            isBusy && { opacity: 0.6 },
                                          ]}
                                        >
                                          <Text style={styles.actionBtnText}>
                                            Selesai
                                          </Text>
                                        </Pressable>
                                      </View>
                                    )}

                                  {order.payment_status === "lunas" &&
                                    order.order_status === "siap_diambil" && (
                                      <Pressable
                                        disabled={isBusy}
                                        onPress={() =>
                                          handleChangeOrderStatus(
                                            order,
                                            "selesai",
                                          )
                                        }
                                        style={[
                                          styles.actionBtnPrimary,
                                          isBusy && { opacity: 0.6 },
                                        ]}
                                      >
                                        <Text style={styles.actionBtnText}>
                                          Selesai
                                        </Text>
                                      </Pressable>
                                    )}

                                  {(order.order_status === "selesai" ||
                                    order.order_status === "dibatalkan") && (
                                    <Text style={styles.rowSub}>
                                      {order.order_status === "selesai"
                                        ? "Selesai"
                                        : "Dibatalkan"}
                                    </Text>
                                  )}
                                </View>
                              </View>
                            );
                          })}
                        </View>
                      </ScrollView>
                    )}
                  </View>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </View>

      {/* Modal Tambah/Edit Menu */}
      <Modal
        visible={menuModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={[styles.modalCard, { maxHeight: "88%" }]}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.modalTitle}>
                {editingMenu ? "Ubah Menu" : "Tambah Menu"}
              </Text>

              <Text style={styles.modalFieldLabel}>Nama Menu</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Contoh: Kopi Susu Mantap"
                placeholderTextColor="#9CA3AF"
                value={formName}
                onChangeText={setFormName}
              />

              <Text style={styles.modalFieldLabel}>Harga (Rp)</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Contoh: 15000"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                value={formPrice}
                onChangeText={setFormPrice}
              />

              <Text style={styles.modalFieldLabel}>Kategori</Text>
              <View style={styles.catChipRow}>
                {CATEGORY_LIST.map((c) => (
                  <Pressable
                    key={c.id}
                    onPress={() => setFormCategoryId(c.id)}
                    style={[
                      styles.catChip,
                      formCategoryId === c.id && styles.catChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        formCategoryId === c.id && styles.catChipTextActive,
                      ]}
                    >
                      {c.name}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.modalFieldLabel}>URL Gambar</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="https://..."
                placeholderTextColor="#9CA3AF"
                autoCapitalize="none"
                value={formImage}
                onChangeText={setFormImage}
              />

              <Text style={styles.modalFieldLabel}>Deskripsi</Text>
              <TextInput
                style={[styles.modalInput, { height: 70, textAlignVertical: "top" }]}
                placeholder="Masukkan deskripsi singkat menu"
                placeholderTextColor="#9CA3AF"
                multiline
                value={formDesc}
                onChangeText={setFormDesc}
              />

              <View style={styles.modalBtnRow}>
                <Pressable
                  onPress={() => setMenuModalVisible(false)}
                  style={styles.modalCancelBtn}
                >
                  <Text style={styles.modalCancelText}>Batal</Text>
                </Pressable>
                <Pressable
                  disabled={savingMenu}
                  onPress={handleSaveMenu}
                  style={styles.modalSaveBtn}
                >
                  <Text style={styles.modalSaveText}>
                    {savingMenu ? "Menyimpan..." : "Simpan"}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal Detail Item Pesanan */}
      <Modal
        visible={!!detailOrder}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailOrder(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { marginBottom: 0, flex: 1 }]}>
                Detail {detailOrder?.order_number}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tutup detail pesanan"
                onPress={() => setDetailOrder(null)}
                style={styles.modalCloseBtn}
                hitSlop={8}
              >
                <Text style={styles.modalCloseBtnText}>✕</Text>
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {detailOrder?.items?.map((item, idx) => (
                <View key={`${item.id}-${idx}`} style={styles.detailItemRow}>
                  <Image
                    source={{ uri: item.image }}
                    style={styles.menuThumb}
                    resizeMode="contain"
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{item.name}</Text>
                    <Text style={styles.rowSub}>
                      {item.quantity}x {formatRupiah(item.price)}
                    </Text>
                  </View>
                  <Text style={styles.orderTotal}>
                    {formatRupiah(item.price * item.quantity)}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal Bukti Pembayaran */}
      <Modal
        visible={!!proofOrder}
        transparent
        animationType="fade"
        onRequestClose={closeProofModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { marginBottom: 0, flex: 1 }]}>
                Bukti Bayar {proofOrder?.order_number}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tutup bukti pembayaran"
                onPress={closeProofModal}
                style={styles.modalCloseBtn}
                hitSlop={8}
              >
                <Text style={styles.modalCloseBtnText}>✕</Text>
              </Pressable>
            </View>
            <Text style={styles.rowSub}>
              Customer: {proofOrder?.customer_name} •{" "}
              {formatRupiah(Number(proofOrder?.total_amount ?? 0))}
            </Text>

            {proofOrder?.payment_proof_url ? (
              <Image
                source={{ uri: proofOrder.payment_proof_url }}
                style={styles.proofImageModal}
                resizeMode="contain"
              />
            ) : (
              <Text style={styles.emptyOrdersText}>
                Tidak ada gambar bukti pembayaran.
              </Text>
            )}

            {proofOrder?.payment_status === "menunggu_konfirmasi" && (
              <>
                <View style={styles.proofActionRow}>
                  <Pressable
                    disabled={updatingOrderId === proofOrder.id}
                    onPress={() => handleRejectPayment(proofOrder, rejectReason)}
                    style={[
                      styles.modalRejectBtn,
                      { flex: 1 },
                      updatingOrderId === proofOrder.id && { opacity: 0.6 },
                    ]}
                  >
                    <Text style={styles.modalSaveText}>Tolak</Text>
                  </Pressable>

                  <Pressable
                    disabled={updatingOrderId === proofOrder.id}
                    onPress={() => handleConfirmPayment(proofOrder)}
                    style={[
                      styles.modalVerifyBtn,
                      { flex: 1 },
                      updatingOrderId === proofOrder.id && { opacity: 0.6 },
                    ]}
                  >
                    <Text style={styles.modalSaveText}>Verifikasi</Text>
                  </Pressable>
                </View>

                <Text style={[styles.modalFieldLabel, { marginTop: 12 }]}>
                  Alasan penolakan (dikirim ke customer jika ditolak)
                </Text>
                <TextInput
                  style={styles.rejectReasonInput}
                  placeholder="Contoh: Nominal transfer tidak sesuai atau bukti kurang jelas"
                  placeholderTextColor="#9CA3AF"
                  value={rejectReason}
                  onChangeText={setRejectReason}
                  multiline
                  editable={updatingOrderId !== proofOrder.id}
                />
              </>
            )}

            {proofOrder?.payment_status === "lunas" && (
              <View style={styles.proofStatusNoteGreen}>
                <Text style={styles.proofStatusNoteGreenText}>
                  Pembayaran sudah diverifikasi
                </Text>
              </View>
            )}

            {proofOrder?.payment_status === "dibatalkan" && (
              <View style={styles.proofStatusNoteRed}>
                <Text style={styles.proofStatusNoteRedText}>
                  Pembayaran ditolak
                </Text>
                {!!proofOrder.rejection_reason?.trim() && (
                  <Text style={styles.proofStatusReasonText}>
                    Alasan: {proofOrder.rejection_reason.trim()}
                  </Text>
                )}
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
