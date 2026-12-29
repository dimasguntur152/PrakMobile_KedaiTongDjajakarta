# Kedai Tong Djajakarta — Aplikasi Mobile Pemesanan Pickup

Aplikasi mobile berbasis **React Native (Expo)** dengan backend **Supabase** untuk pemesanan makanan dan minuman secara *pickup* (ambil di kedai) di **Kedai Tong Djajakarta**. Aplikasi ini memiliki dua peran utama (**Customer** dan **Admin**) dalam satu pintu login yang terintegrasi secara *real-time*.

---

## Fitur Utama

### 1. Autentikasi Terpadu (Customer & Admin)
- Satu halaman login (`src/app/login.tsx`) yang otomatis mendeteksi peran akun (`customer` atau `admin`).
- Registrasi akun hanya tersedia untuk **Customer**, sedangkan akun **Admin** dikonfigurasi langsung melalui database.
- Sesi login tersimpan secara persisten menggunakan `ExpoSecureStoreAdapter` (atau `localStorage` pada Web).

### 2. Fitur Customer
- **Beranda & Katalog Menu (`src/app/(tabs)/home.tsx`):**
  - Mengambil daftar menu aktif dari Supabase REST API menggunakan `fetch()` dan memvalidasi data menggunakan `Promise` (`resolve` / `reject`).
  - Pencarian menu secara *real-time* dan filter berdasarkan kategori (*Semua*, *Kopi*, *Non-Kopi*, *Makanan*, *Lain-lain*).
  - Pengelolaan keranjang belanja langsung pada kartu menu (`+`, `-`, jumlah item) maupun melalui modal keranjang.
- **Alur Pemesanan & Pembayaran QRIS:**
  - **Detail Pesanan (`src/app/detail-pesanan.tsx`):** Menampilkan daftar menu yang dipesan beserta gambar, kuantitas, total pembayaran, serta informasi layanan *Pickup*.
  - **Pembayaran (`src/app/pembayaran.tsx`):** Menampilkan kode QRIS kedai dan fitur unggah bukti pembayaran dari galeri perangkat (`expo-image-picker`) ke Supabase Storage (`payment-proofs`).
  - **Menunggu Konfirmasi (`src/app/menunggu-konfirmasi.tsx`):** Memantau verifikasi pembayaran oleh Admin secara *real-time* (termasuk alasan penolakan apabila bukti pembayaran ditolak).
  - **Pantau Pesanan (`src/app/pantau-pesanan.tsx`):** Memantau status pengerjaan pesanan (*Diproses* → *Siap Diambil* → *Selesai*) dan otomatis berpindah ke halaman **Pesanan Berhasil** (`src/app/pesanan-berhasil.tsx`) saat selesai.
- **Aktivitas & Riwayat Pesanan (`src/app/(tabs)/activity.tsx`):**
  - Menampilkan seluruh riwayat pesanan customer yang tersimpan di Supabase lengkap dengan detail item, gambar, dan tombol **Pantau Pesanan** untuk pesanan yang masih berlangsung.
- **Profil & Akses Perangkat (`src/app/(tabs)/profile.tsx`):**
  - **Lokasi Kedai (`src/app/lokasi-kedai.tsx`):** Menampilkan peta lokasi kedai dan posisi GPS perangkat saat ini (`expo-location` & `react-native-maps`).
  - **Notifikasi & Jadwal (`src/app/notifikasi-jadwal.tsx`):** Mengatur pengingat harian makan siang di kedai pukul 12:00 (`expo-notifications`).
  - **Push Token (`src/app/push.tsx`):** Mengambil, menyalin (`expo-clipboard`), dan menyimpan `ExponentPushToken` perangkat ke tabel `push_tokens` Supabase.

### 3. Fitur Admin Panel (`src/app/admin.tsx`)
- Tampilan **responsif** untuk Desktop/Web (sidebar kiri), Tablet, dan HP (header atas dengan menu dropdown).
- **Status Menu:** Ringkasan total menu, menu tersedia, menu habis, serta grafik progres ketersediaan per kategori.
- **Kelola Menu:** Tambah menu baru, ubah detail menu, aktif/nonaktifkan status ketersediaan menu, dan hapus menu.
- **Kelola Pesanan (Tampilan Tabel Real-Time):**
  - Menerima notifikasi lokal saat ada pesanan baru masuk.
  - Melihat detail item pesanan dan memeriksa gambar bukti pembayaran customer.
  - Melakukan aksi **Verifikasi** pembayaran, **Tolak** pembayaran beserta alasan, serta memperbarui status pesanan (*Diproses* → *Siap Diambil* → *Selesai*).

---

## Teknologi yang Digunakan

- **Framework:** Expo SDK 58 (`expo`), React Native 0.88, React 19
- **Routing & Navigasi:** Expo Router (`expo-router`) dengan `Stack`, `Tabs`, dan `Redirect`
- **Backend & Database:** Supabase (`@supabase/supabase-js` — Auth, PostgreSQL, Row Level Security, Realtime, Storage)
- **Akses Perangkat:** `expo-location`, `expo-image-picker`, `expo-haptics`, `expo-notifications`, `expo-clipboard`, `expo-device`, `expo-secure-store`
- **Bahasa & Linter:** TypeScript & ESLint (`eslint-config-expo`)

---

## Struktur Proyek

```text
├── assets/
│   └── images/                  # Logo kedai, QRIS, dan aset ikon
├── src/
│   ├── app/
│   │   ├── (tabs)/
│   │   │   ├── _layout.tsx      # Konfigurasi Bottom Tab Navigator
│   │   │   ├── home.tsx         # Halaman Beranda & Katalog Menu
│   │   │   ├── activity.tsx     # Halaman Aktivitas & Riwayat Pesanan
│   │   │   └── profile.tsx      # Halaman Profil & Pengaturan
│   │   ├── _layout.tsx          # Root Stack Navigator & Notification Listener
│   │   ├── index.tsx            # Redirect otomatis sesuai role (Admin/Customer)
│   │   ├── login.tsx            # Halaman Login & Registrasi Customer
│   │   ├── admin.tsx            # Halaman Admin Panel Responsif
│   │   ├── detail-pesanan.tsx   # Ringkasan Item & Konfirmasi Pickup
│   │   ├── pembayaran.tsx       # Halaman QRIS & Upload Bukti Pembayaran
│   │   ├── menunggu-konfirmasi.tsx # Halaman Tunggu Verifikasi Pembayaran
│   │   ├── pantau-pesanan.tsx   # Halaman Pemantauan Status Pesanan
│   │   ├── pesanan-berhasil.tsx # Halaman Konfirmasi Pesanan Selesai
│   │   ├── lokasi-kedai.tsx     # Peta Lokasi Kedai & GPS Pengguna
│   │   ├── notifikasi-jadwal.tsx# Pengaturan Jadwal Pengingat Harian
│   │   └── push.tsx             # Pengelolaan Expo Push Token
│   ├── contexts/
│   │   └── AuthContext.tsx      # State global autentikasi & role pengguna
│   ├── data/
│   │   └── defaultMenus.ts      # Data fallback 31 menu kedai
│   ├── lib/
│   │   ├── supabase.ts          # Konfigurasi client & storage Supabase
│   │   └── notifications.ts     # Helper izin, channel, & jadwal notifikasi
│   ├── services/
│   │   ├── coffeeService.ts     # Fetch REST API menu & CRUD menu Admin
│   │   ├── coffeePromise.ts     # Validasi data menu dengan Promise (resolve/reject)
│   │   └── orderService.ts      # Upload bukti bayar & CRUD pesanan Supabase
│   ├── types/
│   │   ├── coffee.ts            # Interface MenuCategory, MenuItem, CartItem
│   │   └── order.ts             # Interface OrderItem, OrderRecord, Status
│   └── styles.ts                # Sentralisasi seluruh StyleSheet aplikasi
└── supabase/
    ├── menu_setup.sql           # Skema & seed data tabel categories & menus
    └── admin_orders_setup.sql   # Skema profiles, akun admin, orders, RLS, & storage
```

---

## Cara Menjalankan Proyek

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Konfigurasi Environment Variable
Buat file `.env` pada root proyek dan isi kredensial Supabase Anda:
```env
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<publishable-atau-anon-key>
```

### 3. Setup Database Supabase
Jalankan script SQL berikut di **SQL Editor** Supabase secara berurutan:
1. `supabase/menu_setup.sql` — membuat tabel `categories` dan `menus` beserta 31 data menu awal.
2. `supabase/admin_orders_setup.sql` — membuat tabel `profiles`, akun admin default, tabel `orders`, kebijakan RLS, Realtime, serta bucket storage `payment-proofs`.

### 4. Akun Login Admin Default
- **Email:** `admin@kedaitong.com`
- **Password:** `Admin123!`

### 5. Menjalankan Aplikasi
```bash
npx expo start
```
Anda dapat membuka aplikasi melalui **Expo Go**, **Android Emulator**, **iOS Simulator**, atau **Web**.

### 6. Pemeriksaan Kode
```bash
npx tsc --noEmit
npx eslint src
```

---

## Ringkasan Implementasi Modul Praktikum

| Modul | Topik | Implementasi pada Proyek |
| :--- | :--- | :--- |
| **Modul 1** | Basic Syntax & UI | Custom function & loop (`strongVibration`, `formatRupiah`, `.map()`), Type & Array of Object (`MenuItem`, `OrderRecord`, `DEFAULT_MENUS`), serta Inline & External Styles (`src/styles.ts`). |
| **Modul 2** | State, Hooks, & Page Navigation | Hooks `useState` dan `useEffect`, navigasi `expo-router` (`push()`, `back()`, `replace()`, `<Redirect />`), serta `_layout.tsx` dengan `<Stack.Screen>`. |
| **Modul 3** | Asynchronous Programming & API Call | `fetch()` ke endpoint REST Supabase dan pemetaan ke interface `MenuItem` (`coffeeService.ts`), custom & pre-built `async/await`, serta `.then()`, `resolve()`, dan `reject()` (`coffeePromise.ts` & `home.tsx`). |
| **Modul 4** | Local or Cloud Storage | Penyimpanan permanen di Cloud Database & Storage **Supabase** (`menus`, `categories`, `profiles`, `orders`, `push_tokens`, `payment-proofs`) serta persistensi sesi dengan `ExpoSecureStoreAdapter`. |
| **Modul 5** | Device Access | Menggunakan `expo-location` (`lokasi-kedai.tsx`), `expo-image-picker` (`pembayaran.tsx`), `expo-haptics` (`login.tsx`, `profile.tsx`, `admin.tsx`), `expo-clipboard` & `expo-device` (`push.tsx`). |
| **Modul 6** | Push Notifications | Integrasi `expo-notifications` (`_layout.tsx`, `notifications.ts`, `push.tsx`) untuk notifikasi lokal, pengingat terjadwal, dan pendaftaran `ExponentPushToken` ke database. |
