import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // HEADER INFORMASI PENGGUNA
  headerContainer: {
    width: "100%",
    backgroundColor: "#FFF4E6",
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  profileInfo: {
    flex: 1,
    marginRight: 12,
  },

  profileName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222222",
  },

  profileEmail: {
    fontSize: 12,
    color: "#666666",
    marginTop: 4,
  },

  logoutButton: {
    backgroundColor: "#B51F1F",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
  },

  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
  },

  // BERANDA
  home: {
    minHeight: 700,
    backgroundColor: "#FFF4E6",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
  },

  logo: {
    width: 180,
    height: 180,
    borderRadius: 90,
    marginBottom: 20,
  },

  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#B51F1F",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 16,
    color: "#6B3A24",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 30,
  },

  homeButton: {
    backgroundColor: "#B51F1F",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
    marginTop: 5,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
  },

  // DAFTAR MENU
  menuSection: {
    minHeight: 700,
    backgroundColor: "#FFF4E6",
    paddingHorizontal: 20,
    paddingTop: 35,
    paddingBottom: 40,
  },

  sectionTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#B51F1F",
    marginBottom: 15,
  },

  searchBox: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9822B",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 10,
  },

  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#F0B35B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  menuInfo: {
    flex: 1,
  },

  menuName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#4A2415",
    marginBottom: 4,
  },

  menuPrice: {
    fontSize: 14,
    color: "#C45A16",
  },

  menuButton: {
    backgroundColor: "#B51F1F",
    paddingVertical: 9,
    paddingHorizontal: 22,
    borderRadius: 8,
    marginLeft: 15,
  },

  retryButton: {
    backgroundColor: "#B51F1F",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    width: 140,
    alignSelf: "center",
    marginTop: 10,
  },

  notFound: {
    textAlign: "center",
    color: "#777777",
    marginTop: 10,
  },

  // DETAIL PESANAN
  detailContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#FFFFFF",
  },

  detailCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1.5,
    borderColor: "#B51F1F",
  },

  detailTitle: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#B51F1F",
    marginBottom: 20,
  },

  detailName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4A2415",
    marginBottom: 8,
  },

  detailPrice: {
    fontSize: 16,
    color: "#C45A16",
  },

  detailButtonRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 25,
  },

  backButton: {
    flex: 1,
    backgroundColor: "#777777",
    paddingVertical: 12,
    borderRadius: 8,
  },

  confirmButton: {
    flex: 1,
    backgroundColor: "#B51F1F",
    paddingVertical: 12,
    borderRadius: 8,
  },

  // PESANAN BERHASIL
  successContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#FFFFFF",
  },

  successIcon: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: "#2E9B57",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  successIconText: {
    color: "#FFFFFF",
    fontSize: 42,
    fontWeight: "bold",
  },

  successTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#B51F1F",
    marginBottom: 15,
    textAlign: "center",
  },

  successText: {
    fontSize: 16,
    color: "#4A2415",
    textAlign: "center",
    marginBottom: 30,
  },

  successButton: {
    backgroundColor: "#B51F1F",
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 8,
  },

  coffeeThumb: {
    width: 75,
    height: 75,
    borderRadius: 10,
    marginRight: 12,
  },

  // LOGIN
  container: {
    flex: 1,
    backgroundColor: "#F7F3ED",
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 16,
    elevation: 3,
  },

  loginTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#6B241E",
    textAlign: "center",
    marginBottom: 8,
  },

  loginSubtitle: {
    fontSize: 14,
    color: "#666666",
    textAlign: "center",
    marginBottom: 28,
  },

  inputGroup: {
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333333",
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: "#D8D0C6",
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },

  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D8D0C6",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    paddingRight: 8,
  },

  passwordInput: {
    flex: 1,
    padding: 12,
    fontSize: 15,
    color: "#111827",
  },

  eyeButton: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  message: {
    fontSize: 13,
    marginBottom: 14,
  },

  errorMessage: {
    color: "#B42318",
  },

  successMessage: {
    color: "#16803C",
  },

  button: {
    backgroundColor: "#8B2E24",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  switchButton: {
    marginTop: 20,
    alignItems: "center",
  },

  switchText: {
    color: "#8B2E24",
    fontSize: 14,
    fontWeight: "600",
  },
});

// ==========================================
// BERANDA (HOME TAB)
// ==========================================
export const homeStyles = StyleSheet.create({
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

// ==========================================
// AKTIVITAS (ACTIVITY TAB)
// ==========================================
export const activityStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1.5,
    borderBottomColor: "#B51F1F",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 32,
    flexGrow: 1,
  },
  centerBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 14,
    padding: 20,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
  },
  emptyDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: "#4B5563",
    marginTop: 8,
  },
  menuButton: {
    alignSelf: "flex-start",
    backgroundColor: "#B51F1F",
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 8,
    marginTop: 16,
  },
  menuButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    gap: 8,
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  orderDate: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  badgeGreen: { backgroundColor: "#DCFCE7" },
  badgeAmber: { backgroundColor: "#FEF3C7" },
  badgeRed: { backgroundColor: "#FEE2E2" },
  statusText: { fontSize: 11, fontWeight: "700" },
  textGreen: { color: "#15803D" },
  textAmber: { color: "#B45309" },
  textRed: { color: "#B91C1C" },
  itemsBox: {
    paddingVertical: 10,
    gap: 8,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  itemImage: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: "#F9FAFB",
  },
  itemName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  itemMeta: {
    fontSize: 12,
    color: "#6B7280",
  },
  itemSubtotal: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  totalLabel: {
    fontSize: 11,
    color: "#6B7280",
  },
  totalValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#B51F1F",
  },
  trackButton: {
    backgroundColor: "#B51F1F",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  trackButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});

// ==========================================
// PROFIL (PROFILE TAB)
// ==========================================
export const profileStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1.5,
    borderBottomColor: "#B51F1F",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 32,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },
  accountCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: "center",
    marginBottom: 20,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#FEF2F2",
    borderWidth: 1.5,
    borderColor: "#FECACA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarIcon: {
    fontSize: 32,
  },
  customerName: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111827",
  },
  customerEmail: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },
  menuGroup: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    overflow: "hidden",
    marginBottom: 24,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 15,
    backgroundColor: "#FFFFFF",
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  menuIcon: {
    fontSize: 18,
  },
  menuTextBox: {
    flex: 1,
    marginRight: 8,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  menuSubtitle: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  chevron: {
    fontSize: 22,
    color: "#9CA3AF",
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginLeft: 68,
  },
  logoutButton: {
    backgroundColor: "#C41E22",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});

// ==========================================
// DETAIL PESANAN
// ==========================================
export const detailStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1.5,
    borderBottomColor: "#B51F1F",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  scrollView: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 28,
  },
  pickupBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FEF2F2",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    gap: 10,
  },
  pickupIcon: {
    fontSize: 20,
    marginTop: 2,
  },
  pickupTextBox: {
    flex: 1,
  },
  pickupTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#B51F1F",
    marginBottom: 3,
  },
  pickupDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: "#4B5563",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10,
  },
  itemsCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  itemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  itemImage: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: "#F9FAFB",
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
    marginRight: 8,
  },
  itemName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  itemMeta: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 3,
  },
  itemSubtotal: {
    fontSize: 14,
    fontWeight: "700",
    color: "#B51F1F",
  },
  totalCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#B51F1F",
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1.5,
    borderTopColor: "#B51F1F",
  },
  backButton: {
    flex: 1,
    backgroundColor: "#6B7280",
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  backButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  paymentButton: {
    flex: 1,
    backgroundColor: "#B51F1F",
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  paymentButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});

// ==========================================
// PEMBAYARAN
// ==========================================
export const pembayaranStyles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  headerDivider: {
    height: 1.5,
    backgroundColor: "#B51F1F",
    width: "100%",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  totalCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  totalPrice: {
    fontSize: 26,
    fontWeight: "700",
    color: "#B51F1F",
    marginTop: 4,
  },
  orderSummary: {
    fontSize: 13,
    color: "#374151",
    marginTop: 4,
  },
  qrisCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
    textAlign: "center",
  },
  cardSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 14,
  },
  qrisImageBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  qrisImage: {
    width: 220,
    height: 220,
  },
  uploadCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
  },
  uploadButton: {
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderStyle: "dashed",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    backgroundColor: "#FEF2F2",
  },
  uploadButtonText: {
    color: "#B51F1F",
    fontSize: 14,
    fontWeight: "700",
  },
  proofBox: {
    marginTop: 14,
    alignItems: "center",
    gap: 8,
  },
  proofPreview: {
    width: 120,
    height: 120,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  proofFileName: {
    fontSize: 13,
    color: "#2E9B57",
    fontWeight: "600",
    textAlign: "center",
  },
  confirmButton: {
    backgroundColor: "#B51F1F",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  disabled: {
    opacity: 0.6,
  },
});

// ==========================================
// MENUNGGU KONFIRMASI
// ==========================================
export const menungguStyles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  headerDivider: {
    height: 1.5,
    backgroundColor: "#B51F1F",
    width: "100%",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 16,
    padding: 22,
    alignItems: "center",
    marginBottom: 16,
  },
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  badgePending: {
    backgroundColor: "#FEF3C7",
  },
  badgeCancel: {
    backgroundColor: "#FEE2E2",
  },
  badgeTextPending: {
    color: "#B45309",
    fontSize: 12,
    fontWeight: "700",
  },
  badgeTextCancel: {
    color: "#B91C1C",
    fontSize: 12,
    fontWeight: "700",
  },
  title: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },
  desc: {
    fontSize: 14,
    lineHeight: 20,
    color: "#4B5563",
    textAlign: "center",
  },
  homeButton: {
    marginTop: 18,
    backgroundColor: "#B51F1F",
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 22,
  },
  homeButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 16,
    padding: 18,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    gap: 12,
  },
  infoLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
    flexShrink: 1,
    textAlign: "right",
  },
  homeFooter: {
    marginTop: 18,
    alignItems: "center",
    gap: 10,
  },
  activityHint: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
  },
  homeButtonFull: {
    width: "100%",
    backgroundColor: "#B51F1F",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
});

// ==========================================
// PANTAU PESANAN
// ==========================================
export const pantauStyles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  headerDivider: {
    height: 1.5,
    backgroundColor: "#B51F1F",
    width: "100%",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  statusCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  statusBadgePending: {
    backgroundColor: "#FEF3C7",
  },
  statusBadgeReady: {
    backgroundColor: "#DCFCE7",
  },
  statusBadgeCancel: {
    backgroundColor: "#FEE2E2",
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  statusBadgeTextPending: {
    color: "#B45309",
  },
  statusBadgeTextReady: {
    color: "#15803D",
  },
  statusBadgeTextCancel: {
    color: "#B91C1C",
  },
  statusTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },
  statusDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: "#4B5563",
    textAlign: "center",
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    borderRadius: 16,
    padding: 18,
    marginBottom: 22,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    gap: 12,
  },
  infoLabel: {
    fontSize: 13,
    color: "#6B7280",
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
    flexShrink: 1,
    textAlign: "right",
  },
  homeButton: {
    marginTop: 16,
    backgroundColor: "#B51F1F",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  homeFooter: {
    alignItems: "center",
    gap: 10,
  },
  homeButtonFull: {
    width: "100%",
    backgroundColor: "#B51F1F",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
});

// ==========================================
// NOTIFIKASI & JADWAL
// ==========================================
export const jadwalStyles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  headerDivider: {
    height: 1.5,
    backgroundColor: "#B51F1F",
    width: "100%",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#B51F1F",
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: "#4B5563",
    marginBottom: 20,
  },
  scheduleButton: {
    backgroundColor: "#2E9B57",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#6B7280",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
  },
  disabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});

// ==========================================
// LOKASI KEDAI
// ==========================================
export const lokasiStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  headerDivider: { height: 1.5, backgroundColor: "#B51F1F", width: "100%" },
  map: { width: "100%", height: "65%" },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#FFFFFF",
  },
  errorText: { color: "red", textAlign: "center", fontSize: 16 },
  infoBox: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: "#B51F1F",
    marginTop: -20,
    elevation: 5,
  },
  title: { fontWeight: "bold", fontSize: 16, marginBottom: 5, color: "#B51F1F" },
});

// ==========================================
// PUSH TOKEN
// ==========================================
export const pushStyles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  headerDivider: { height: 1.5, backgroundColor: "#B51F1F", width: "100%" },
  container: { flex: 1, padding: 24, justifyContent: "center" },
  icon: { fontSize: 48, textAlign: "center", marginBottom: 8 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#B51F1F",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: "#6B3A24",
    textAlign: "center",
    marginBottom: 20,
  },
  tokenBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: "#B51F1F",
  },
  tokenLabel: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#B51F1F",
    marginBottom: 6,
  },
  tokenText: { fontSize: 12, color: "#333" },
  button: {
    backgroundColor: "#B51F1F",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  saveButton: { backgroundColor: "#D9822B" },
  buttonText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 14 },
  disabled: { opacity: 0.6 },
});

// ==========================================
// ADMIN PANEL
// ==========================================
export const adminStyles = StyleSheet.create({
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
