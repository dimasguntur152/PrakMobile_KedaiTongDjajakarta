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
  StyleSheet,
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

    const ordersChannel = supabase
      .channel("admin-orders-realtime")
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
              await Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success,
              );
            })().catch(() => {});
          }
        },
      )
      .subscribe();

    const menusChannel = supabase
      .channel("admin-menus-realtime")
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
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(menusChannel);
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
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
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
          </View>
        </View>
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

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FAF8F5" },
  desktopShell: { flex: 1, flexDirection: "row" },
  mobileShell: { flex: 1, flexDirection: "column" },

  sidebar: {
    width: 220,
    backgroundColor: "#FFFFFF",
    borderRightWidth: 1,
    borderRightColor: "#E5E7EB",
    justifyContent: "space-between",
    paddingVertical: 18,
    paddingHorizontal: 14,
  },
  sidebarBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 22,
    paddingHorizontal: 6,
  },
  brandLogo: { width: 38, height: 38, borderRadius: 19 },
  brandLogoSmall: { width: 32, height: 32, borderRadius: 16 },
  brandTitle: { fontSize: 15, fontWeight: "700", color: "#111827" },
  brandTitleSmall: { fontSize: 14, fontWeight: "700", color: "#111827" },
  brandSub: { fontSize: 10, fontWeight: "700", color: "#6B7280" },

  navList: { gap: 6 },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  navItemActive: { backgroundColor: "#FEF2F2" },
  navIcon: { fontSize: 15 },
  navLabel: { fontSize: 14, fontWeight: "500", color: "#4B5563" },
  navLabelActive: { color: "#B51F1F", fontWeight: "700" },

  sidebarLogout: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FECACA",
    backgroundColor: "#FEF2F2",
    alignItems: "center",
  },
  sidebarLogoutText: { color: "#B51F1F", fontSize: 14, fontWeight: "700" },

  mobileHeaderWrapper: {
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1.5,
    borderBottomColor: "#B51F1F",
  },
  mobileHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  mobileBrand: { flexDirection: "row", alignItems: "center", gap: 10 },
  mobileHeaderActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  hamburgerBtn: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  hamburgerText: { fontSize: 18, color: "#111827" },
  logoutIconBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FECACA",
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
  },
  logoutIconText: { fontSize: 12, color: "#B51F1F", fontWeight: "700" },
  mobileDropdown: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    gap: 4,
  },

  mainArea: { flex: 1, backgroundColor: "#FAF8F5" },
  desktopTopBar: {
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  desktopTopBarTitle: { fontSize: 15, fontWeight: "700", color: "#111827" },
  mainScroll: { flex: 1 },
  mainContent: { padding: 18, paddingBottom: 32 },
  centerBox: { flex: 1, alignItems: "center", justifyContent: "center" },

  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    color: "#B51F1F",
    letterSpacing: 0.8,
  },
  heading: { fontSize: 22, fontWeight: "700", color: "#111827", marginTop: 2 },
  subheading: { fontSize: 13, color: "#6B7280", marginTop: 2, marginBottom: 14 },

  statsRow: { flexDirection: "row", gap: 12, marginBottom: 16 },
  statsCol: { flexDirection: "column" },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5B4B4",
    borderRadius: 12,
    padding: 14,
  },
  statLabel: { fontSize: 12, color: "#6B7280", fontWeight: "600" },
  statValue: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111827",
    marginVertical: 4,
  },
  statHint: { fontSize: 11, color: "#9CA3AF" },

  panelCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 16,
  },
  panelHeaderRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  panelTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  panelSub: { fontSize: 12, color: "#6B7280", marginTop: 2, marginBottom: 10 },

  headerActionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  addMenuBtn: {
    backgroundColor: "#F5C542",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addMenuBtnText: { fontSize: 13, fontWeight: "700", color: "#111827" },
  searchInput: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 180,
    fontSize: 13,
    backgroundColor: "#FFFFFF",
  },

  listRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  menuThumb: { width: 40, height: 40, borderRadius: 8, marginRight: 10 },
  rowTitle: { fontSize: 14, fontWeight: "600", color: "#111827" },
  rowSub: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  iconActions: { flexDirection: "row", gap: 6, marginLeft: 8 },
  smallIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  smallIconText: { fontSize: 14, color: "#374151" },

  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 14 },
  pillGreen: { backgroundColor: "#DCFCE7" },
  pillAmber: { backgroundColor: "#FEF3C7" },
  pillRed: { backgroundColor: "#FEE2E2" },
  pillText: { fontSize: 11, fontWeight: "700" },
  pillTextGreen: { color: "#15803D" },
  pillTextAmber: { color: "#B45309" },
  pillTextRed: { color: "#B91C1C" },

  emptyOrdersText: { textAlign: "center", color: "#6B7280", paddingVertical: 24 },
  tableWrapper: { minWidth: 880 },
  tableHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FAF8F5",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
  },
  th: {
    fontSize: 11,
    fontWeight: "700",
    color: "#6B7280",
    letterSpacing: 0.4,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  colPesanan: { width: 105, paddingRight: 8 },
  colCustomer: { width: 140, paddingRight: 8 },
  colRingkasan: { width: 185, paddingRight: 8 },
  colTotal: { width: 95, paddingRight: 8 },
  colBukti: { width: 100, paddingRight: 8, alignItems: "flex-start" },
  colPembayaran: { width: 100, paddingRight: 8, alignItems: "flex-start" },
  colStatus: { width: 110, paddingRight: 8, alignItems: "flex-start" },
  colAksi: { width: 150, alignItems: "flex-start" },
  tableActionGroup: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  orderSummaryCell: { fontSize: 12, color: "#374151", marginBottom: 2 },
  orderNumber: { fontSize: 13, fontWeight: "700", color: "#111827" },
  orderMethod: { fontSize: 11, color: "#6B7280" },
  orderCustomer: { fontSize: 13, fontWeight: "700", color: "#111827" },
  orderEmail: { fontSize: 11, color: "#6B7280" },
  orderTotal: { fontSize: 13, fontWeight: "700", color: "#111827" },
  linkBadgeText: { fontSize: 12, fontWeight: "700", color: "#B51F1F" },
  proofBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  proofBadgeText: { fontSize: 11, fontWeight: "700", color: "#B45309" },
  actionBtnPrimary: {
    backgroundColor: "#15803D",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionBtnAmber: {
    backgroundColor: "#D97706",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionBtnText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  proofActionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  modalVerifyBtn: {
    backgroundColor: "#15803D",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalRejectBtn: {
    backgroundColor: "#B51F1F",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    maxWidth: 480,
    width: "100%",
    alignSelf: "center",
  },
  modalTitle: { fontSize: 17, fontWeight: "700", color: "#111827", marginBottom: 12 },
  modalHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCloseBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#374151",
  },
  rejectReasonInput: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 72,
    fontSize: 13,
    color: "#111827",
    backgroundColor: "#FFFFFF",
    textAlignVertical: "top",
  },
  proofStatusNoteGreen: {
    marginTop: 12,
    backgroundColor: "#DCFCE7",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: "center",
  },
  proofStatusNoteGreenText: {
    color: "#15803D",
    fontSize: 13,
    fontWeight: "700",
  },
  proofStatusNoteRed: {
    marginTop: 12,
    backgroundColor: "#FEE2E2",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  proofStatusNoteRedText: {
    color: "#B91C1C",
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
  proofStatusReasonText: {
    color: "#7F1D1D",
    fontSize: 12,
    marginTop: 4,
    textAlign: "center",
  },
  modalFieldLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#374151",
    marginBottom: 4,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#111827",
    backgroundColor: "#FFFFFF",
    marginBottom: 10,
  },
  catChipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  catChipActive: { backgroundColor: "#B51F1F", borderColor: "#B51F1F" },
  catChipText: { fontSize: 12, color: "#374151" },
  catChipTextActive: { color: "#FFFFFF", fontWeight: "700" },
  modalBtnRow: { flexDirection: "row", gap: 10, marginTop: 6 },
  modalCancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
  },
  modalCancelText: { fontWeight: "600", color: "#374151" },
  modalSaveBtn: {
    flex: 1,
    backgroundColor: "#B51F1F",
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
  },
  modalSaveText: { fontWeight: "700", color: "#FFFFFF" },
  detailItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  proofImageModal: {
    width: "100%",
    height: 280,
    marginTop: 10,
    borderRadius: 10,
    backgroundColor: "#F9FAFB",
  },
});
