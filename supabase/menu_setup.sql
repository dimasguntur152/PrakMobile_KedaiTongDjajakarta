-- Jalankan script ini di Supabase SQL Editor (project: prak_mobile_modul4)
-- untuk membuat tabel categories dan menus beserta data menu Kedai Tong Djajakarta.

CREATE TABLE IF NOT EXISTS public.categories (
  id BIGINT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.menus (
  id BIGINT PRIMARY KEY,
  category_id BIGINT NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  price NUMERIC(12, 2) NOT NULL,
  image TEXT NOT NULL,
  label TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Aktifkan Row Level Security (RLS)
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menus ENABLE ROW LEVEL SECURITY;

-- Policy agar semua pengguna (anon & authenticated) dapat membaca data kategori dan menu
DROP POLICY IF EXISTS "Allow public read categories" ON public.categories;
CREATE POLICY "Allow public read categories"
  ON public.categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Allow public read menus" ON public.menus;
CREATE POLICY "Allow public read menus"
  ON public.menus
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Insert data kategori
INSERT INTO public.categories (id, name, created_at, updated_at) VALUES
  (1, 'Kopi', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (2, 'Non-Kopi', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (3, 'Makanan', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (4, 'Lain-lain', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  updated_at = EXCLUDED.updated_at;

-- Insert data 31 menu
INSERT INTO public.menus (id, category_id, name, description, price, image, label, status, created_at, updated_at) VALUES
  (1, 1, 'Americano', 'Espresso yang diencerkan dengan air panas, menghasilkan cita rasa kopi yang kuat dan bersih.', 13000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285299/Americano.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (2, 1, 'Americano Mango', 'Americano segar dengan perpaduan sirup mangga tropis yang manis dan menyegarkan.', 15000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794287275/Americano_Mango.png', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (3, 1, 'Americano Lycchee', 'Americano dengan sentuhan sirup lychee yang eksotis, perpaduan kopi dan buah yang unik.', 15000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285299/Americano_Lycchee.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (4, 1, 'Americano Peach', 'Americano dengan sirup peach yang harum dan segar, kombinasi sempurna antara pahit dan manis.', 15000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285300/Americano_Peach.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (5, 1, 'Hot Americano', 'Americano panas klasik, cocok untuk menemani pagi atau sore hari dengan aroma kopi yang khas.', 8000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285303/Hot_Americano.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (6, 1, 'Kopi Baileys', 'Kopi istimewa dengan sentuhan rasa Baileys yang creamy dan lembut, pengalaman minum kopi yang mewah.', 13000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285304/Kopi_Baileys.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-26T14:00:24.000000Z'),
  (7, 1, 'Kopi Crash', 'Kopi hitam sederhana dengan cita rasa yang kuat dan autentik, harga terjangkau untuk mahasiswa.', 5000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285305/Kopi_Crash.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (8, 1, 'Kopi Crash Susu', 'Kopi crash yang dipadukan dengan susu segar, menghasilkan kopi susu yang creamy dan terjangkau.', 7000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285293/Kopi_Crash_Susu.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (9, 1, 'Kopi Susu Mantap', 'Menu favorit Tong Family! Kopi susu dengan komposisi espresso dan susu yang pas, rasa mantap sejati.', 13000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285294/Kopi_Susu_Mantap.webp', 'BEST SELLER', 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (10, 1, 'Kopi Susu Sangar', 'Kopi susu dengan karakter yang lebih kuat, untuk kamu yang butuh tenaga ekstra menghadapi hari.', 13000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285295/Kopi_Susu_Sangar.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (11, 1, 'Kopi Susu Legit', 'Kopi susu premium dengan rasa yang lebih manis dan legit, sempurna untuk menemani waktu belajarmu.', 15000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285294/Kopi_Susu_Legit.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (12, 2, 'Bublegum', 'Minuman segar dengan rasa bubblegum yang unik dan warna menarik, cocok untuk anak muda.', 13000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285300/Bublegum.jpg', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (13, 2, 'Choco Banana', 'Minuman coklat lezat yang dipadukan dengan pisang, perpaduan rasa yang creamy dan menyenangkan.', 15000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285301/Choco_Banana.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (14, 2, 'Cream Cheese', 'Minuman segar dengan topping cream cheese yang kaya dan gurih, sensasi rasa yang unik.', 13000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285302/Cream_Cheese.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (15, 2, 'Hot Choco Banana', 'Minuman coklat pisang versi panas yang hangat dan nyaman untuk menemani aktivitasmu.', 10000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285303/Hot_Choco_Banana.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (16, 2, 'Hot Coklat', 'Hot chocolate klasik yang hangat dan lezat, pilihan sempurna untuk menghangatkan hari.', 8000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285304/Hot_Coklat.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (17, 2, 'Coklat', 'Minuman coklat dingin yang segar dan kaya rasa, terbuat dari bahan coklat pilihan berkualitas.', 13000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285301/Coklat.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (18, 2, 'Hot Matcha', 'Matcha panas autentik dengan rasa green tea yang khas dan menenangkan, baik untuk kesehatan.', 8000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285304/HOT_MATCHA.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (19, 2, 'Matcha', 'Best seller! Minuman matcha dingin yang menyegarkan dengan rasa green tea yang autentik dan premium.', 13000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285297/MATCHA.jpg', 'BEST SELLER', 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (20, 2, 'Light Spark Lychee', 'Minuman sparkling ringan dengan rasa lychee yang segar dan menyegarkan, cocok untuk hari panas.', 15000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285295/Light_Spark_Lychee.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (21, 2, 'Light Spark Mango', 'Sparkling mango yang menyegarkan dengan rasa mangga tropis yang kuat dan buah-buahan segar.', 15000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285295/Light_Spark_Mango.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (22, 2, 'Light Spark Peach', 'Minuman sparkling dengan rasa peach yang manis dan segar, ringan di perut namun kaya rasa.', 15000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285296/Light_Spark_Peach.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (23, 2, 'Milo Malay', 'Milo ala Malaysia yang creamy dan lezat, dengan rasa coklat malt yang khas dan sangat digemari.', 15000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285298/Milo_Malay.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (24, 2, 'Thai Tea', 'Thai tea autentik dengan rasa teh yang kuat dan susu kental manis yang khas, langsung dari cita rasa Thailand.', 13000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285298/Thai_Tea.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (25, 2, 'Mineral Kecil', 'Air mineral kemasan kecil 330ml untuk menemani makan atau minum obat.', 2000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1797417316/Mineral_Kecil.jpg', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (26, 2, 'Mineral Sedang', 'Air mineral kemasan sedang 600ml, pilihan ideal untuk menjaga hidrasi sepanjang hari di kampus.', 3000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1797417521/Mineral_Sedang.jpg', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (29, 3, 'Mie Abang Jago', 'Mie rebus/goreng spesial yang legendaris dengan bumbu racikan sendiri, lezat dan mengenyangkan.', 15000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1797417567/Mie_Abang_Jago.jpg', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (30, 3, 'Mix Platter', 'Piring campur dengan berbagai pilihan gorengan dan cemilan pilihan, cocok untuk dinikmati bersama.', 13000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1797417590/Mix_Platter.jpg', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (31, 3, 'Nasi Ayam Merah', 'Nasi dengan ayam berbumbu merah yang lezat, sajian makan siang atau malam yang mengenyangkan.', 15000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1797417616/Nasi_Ayam_Merah.jpg', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (32, 4, 'Rokok Surya Ketengan', 'Rokok Surya dijual per batang, tersedia di kedai untuk memenuhi kebutuhan Tong Family.', 3000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1797417641/Rokok_Surya_Ketengan.jpg', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z'),
  (33, 2, 'Matcha Strawberry', '', 15000.00, 'https://res.cloudinary.com/wezbgh2i/image/upload/v1794285297/Matcha_strawberry.webp', NULL, 'active', '2026-12-17T04:14:47.000000Z', '2026-12-17T04:14:47.000000Z')
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  image = EXCLUDED.image,
  label = EXCLUDED.label,
  status = EXCLUDED.status,
  updated_at = EXCLUDED.updated_at;
