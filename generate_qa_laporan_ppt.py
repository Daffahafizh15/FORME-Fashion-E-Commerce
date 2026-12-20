from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


ROOT = Path(r"C:\FORME FASHION E-COMMERCE")
OUTPUT = ROOT / "QA_Detail_Laporan_dan_Presentasi_FORME.pdf"

categories = [
    ("A", "Identitas, Masalah & Ruang Lingkup"),
    ("B", "Arsitektur, Teknologi & Alur Pengembangan"),
    ("C", "Database, Keamanan & Integritas Transaksi"),
    ("D", "Pembagian Tim & Kontribusi Anggota"),
    ("E", "Fungsi Frontend, API & Pengalaman Pelanggan"),
    ("F", "Gemini AI, Pengujian & Evaluasi Produksi"),
    ("G", "Alasan Pemilihan Teknologi"),
]

qa = [
("A","1","Apa latar belakang pembangunan website FORME?",
"Penjelasan kebutuhan brand fashion lokal, masalah belanja daring, dan motivasi memilih arsitektur custom.",
["Marketplace multi-seller membuat brand lokal bersaing berdampingan, terpapar iklan toko lain, perang harga, dan potongan platform.",
"Pembeli online sering kebingungan menentukan ukuran dan belum mengetahui stok varian warna serta ukuran secara real-time.",
"Sistem lama yang sederhana berisiko overselling atau perubahan histori pesanan ketika harga produk diedit.",
"FORME dibangun sebagai single-brand D2C dengan identitas Modern Minimalist monokrom, tiga lini Streetwear, Casual, dan Formal.",
"Transaksi berbasis MySQL dan asisten Gemini menjadi solusi untuk integrasi stok, ukuran, ongkir, dan pengalaman belanja."],
"Memberikan nilai brand, keamanan transaksi, dan rekomendasi belanja yang personal.",
"Bukti: laporan Bab 1 dan slide 2–3."),
("A","2","Mengapa memilih toko digital mandiri daripada bergantung pada marketplace?",
"Menjelaskan perbedaan kendali D2C dengan multi-vendor.",
["Brand dapat mengatur estetika, informasi produk, promosi, dan perjalanan pengguna tanpa distraksi kompetitor.",
"Brand memiliki kendali atas data pelanggan dan dapat membangun hubungan jangka panjang.",
"Transaksi tidak dikenakan potongan komisi marketplace walaupun biaya operasional dan akuisisi pelanggan tetap ditanggung sendiri.",
"Aturan bisnis seperti member-gated detail, ongkir flat, dan pembayaran manual dapat dirancang sesuai kebutuhan.",
"Manajemen tetap memerlukan investasi pada pengembangan, keamanan, server, dan dukungan pelanggan."],
"D2C memberikan kendali lebih besar, tetapi mengubah tanggung jawab operasional menjadi sepenuhnya milik tim FORME.",
"Bukti: laporan Bab 1.1 dan slide 2 serta 13."),
("A","3","Apa rumusan masalah utama yang ingin diselesaikan?",
"Merangkum tiga masalah rekayasa yang menjadi fokus proyek.",
["Pertama, mengatur agar Guest tidak dapat membuka detail varian dan stok.",
"Kedua, menjaga integritas stok serta riwayat harga dan alamat transaksi.",
"Ketiga, mengintegrasikan AI ke katalog dan ukuran tanpa mengarang data stok.",
"Solusinya masing-masing adalah ProtectedRoute/JwtAuthGuard, database transaction/snapshotting, serta Gemini Function Calling ke Prisma."],
"Menjadi dasar pengujian dan pembagian modul pada seluruh tim.",
"Bukti: slide 2 dan laporan Bab 1.2."),
("A","4","Apa tujuan dan manfaat sistem untuk pelanggan, admin, dan pengembang?",
"Menjelaskan manfaat yang berasal dari kebutuhan setiap aktor.",
["Pelanggan memperoleh navigasi bersih, rekomendasi gaya dan ukuran, ongkir transparan, serta pelacakan pesanan.",
"Admin dapat mengelola varian matriks 2D, verifikasi BCA/QRIS, status pesanan, dan laporan omzet.",
"Pengembang menerapkan Clean Layering, validasi DTO, autentikasi, transaksi, dan integrasi AI dalam full-stack TypeScript.",
"Pemilik brand memperoleh kendali katalog, transaksi, dan identitas produk."],
"Sistem tidak hanya menjual barang, tetapi juga menjadi sarana operasional dan pembelajaran rekayasa.",
"Bukti: laporan Bab 1.3."),
("A","5","Apa saja hak akses tiga aktor dalam sistem?",
"Membedakan Guest, Customer, dan Admin secara jelas.",
["Guest dapat membuka landing, katalog, pencarian, filter, sorting, dan chat terbatas.",
"Guest dilarang membuka detail, keranjang, checkout, dan profil; akses detail diarahkan ke login.",
"Customer login Google dapat melihat detail, stok, AI, keranjang, alamat, checkout, bukti bayar, dan pesanan.",
"Admin dapat mengelola kategori, produk, stok, bukti, pesanan, resi, zona, dan dashboard."],
"Setiap hak akses dipisahkan supaya fungsi operasional tidak dicampur.",
"Bukti: slide 3 dan laporan Bab 1.4."),
("A","6","Apa yang membedakan Guest dengan Customer?",
"Menjelaskan perbedaan identitas, hak, dan tujuan percakapan.",
["Guest anonim dan dapat menjelajah katalog publik, sedangkan Customer sudah terautentikasi.",
"Guest hanya dapat melakukan chat AI terbatas dan dialihkan saat ingin detail atau checkout.",
"Customer memiliki cart persisten, alamat, riwayat order, dan akses status pembayaran.",
"OptionalJwtAuthGuard membedakan Guest dan Customer pada chat AI tanpa memaksa login."],
"Pemisahan ini mendukung konversi akun sambil menjaga data operasional tetap terbatas.",
"Bukti: laporan alur aktor dan slide 3."),

("B","7","Bagaimana arsitektur Clean Layering diterapkan?",
"Menjelaskan alur permintaan dari React sampai database.",
["React memanggil API melalui Axios dan tidak berkomunikasi langsung dengan MySQL.",
"Controller menerima request, membaca DTO, dan melakukan routing HTTP.",
"Service menyimpan aturan bisnis, pemeriksaan stok, transaksi, dan snapshot.",
"PrismaService menjalankan query ke MySQL secara aman dan bertipe.",
"Guard dan decorator memeriksa autentikasi serta role sebelum alur diteruskan."],
"Pemisahan ini memudahkan pemeliharaan, pengujian, dan pengembangan paralel.",
"Bukti: slide 4 dan laporan Bab 3."),
("B","8","Mengapa API key Gemini tidak ditaruh di frontend?",
"Menjelaskan alasan keamanan penyimpanan konfigurasi.",
["File frontend dapat dibaca, di-inspect, atau dimodifikasi oleh pengguna melalui DevTools.",
"API key yang tersimpan di React akan mudah diekstrak dan digunakan tanpa kontrol.",
"Key disimpan pada backend/.env dan dipakai hanya oleh AiService.",
"Backend dapat menerapkan rate limit, fallback model, validasi data, dan pencatatan permintaan.",
"Frontend hanya mengirim prompt dan menerima jawaban yang sudah diproses backend."],
"Keamanan key meningkat dan biaya serta akses API dapat dikendalikan dari satu pintu.",
"Bukti: slide 4."),
("B","9","Bagaimana alur pengembangan tujuh tahap dilakukan?",
"Menjelaskan urutan setup hingga pengujian.",
["Tahap 1 membuat monorepo dan konfigurasi MySQL serta environment.",
"Tahap 2 merancang schema, enum, model, dan seed data.",
"Tahap 3 membangun pipeline HTTP, guard, interceptor, filter, dan Swagger.",
"Tahap 4 mengimplementasikan sembilan modul bisnis backend.",
"Tahap 5 membangun frontend, context, routing, dan lima belas halaman.",
"Tahap 6 mengintegrasikan Gemini AI.",
"Tahap 7 melakukan polish UI, build, dan live testing."],
"Pendekatan database-first membuat kontrak data lebih konsisten sebelum API dan UI dibuat.",
"Bukti: slide 5 dan laporan Bab 3."),
("B","10","Mengapa database didesain sebelum integrasi AI?",
"Menjelaskan ketergantungan Gemini pada struktur dan data nyata.",
["Gemini tidak perlu menerima seluruh katalog melalui prompt statis.",
"Function Calling membutuhkan tabel products, product_variants, dan shipping_zones yang telah tersedia.",
"Tool akan mengirim parameter pencarian lalu Prisma query ke MySQL.",
"Struktur data yang jelas memastikan hasil AI dapat dipastikan, dibatasi, dan diuji."],
"Integrasi AI menjadi lapisan pencarian data, bukan sumber data primer.",
"Bukti: slide 5."),
("B","11","Apa teknologi utama frontend dan backend?",
"Memberikan ringkasan stack beserta kegunaannya.",
["NestJS 10 menyediakan API modular, guard, pipe, filter, dan Swagger.",
"React 18 dengan Vite membentuk SPA responsif.",
"Prisma 6 menghubungkan TypeScript dengan MySQL dan transaksi.",
"Tailwind CSS digunakan untuk sistem desain monokrom.",
"Google OAuth melakukan login Customer dan Gemini menyediakan rekomendasi AI."],
"Setiap teknologi dipilih untuk membentuk alur full-stack TypeScript yang terstruktur.",
"Bukti: slide 1 dan 4."),
("B","12","Apa kegunaan environment dan port pada project?",
"Menjelaskan komponen konfigurasi lokal.",
["Frontend berjalan di port 5173.",
"Backend berjalan di port 5000 dengan awalan /api.",
"MySQL Laragon berjalan di port 3306.",
"backend/.env menyimpan DATABASE_URL, JWT_SECRET, OAuth, dan Gemini key.",
"frontend/.env menyimpan VITE_GOOGLE_CLIENT_ID."],
"Pemisahan port dan environment memisahkan konfigurasi klien, server, database, dan layanan eksternal.",
"Bukti: laporan Bab 3 Tahap 1."),

("C","13","Mengapa memakai 12 tabel serta matriks varian 2D?",
"Menjelaskan normalisasi data katalog dan stok.",
["Kategori, produk, foto, dan varian dipisahkan agar informasi tidak berulang.",
"Setiap varian menyimpan kombinasi size dan color serta SKU unik.",
"Cart dan OrderItem merujuk varian tertentu supaya ukuran dan warna tidak tertukar.",
"Password, alamat, zona, pesanan, dan pembayaran mendapat model tersendiri."],
"Normalisasi meningkatkan konsistensi dan mempermudah pencarian stok.",
"Bukti: schema.prisma dan slide 11."),
("C","14","Mengapa tipe harga memakai Decimal(12,2)?",
"Menjelaskan presisi angka keuangan.",
["Float memakai representasi biner yang dapat menimbulkan galat pembulatan.",
"Int tidak cocok untuk nilai uang bila aplikasi memerlukan dua angka desimal.",
"Decimal(12,2) menyimpan dua desimal secara eksak.",
"Kolom ini dipakai pada harga, ongkir, subtotal, total, dan pembayaran."],
"Mengurangi risiko selisih rupiah akibat pembulatan.",
"Bukti: schema.prisma dan slide 11."),
("C","15","Bagaimana login Google diverifikasi dengan aman?",
"Menjelaskan proses autentikasi Customer dari browser ke server.",
["Frontend mengirim Google credential ke POST /api/auth/google.",
"OAuth2Client.verifyIdToken memverifikasi tanda tangan dan GOOGLE_CLIENT_ID.",
"Server memastikan payload.email_verified bernilai true.",
"Pengguna dibuat atau diperbarui dengan upsert dan dipaksa berrole CUSTOMER.",
"Cart dibuat pertama kali jika belum ada dan server menerbitkan JWT FORME selama tujuh hari."],
"Klien tidak bisa mengklaim identitas atau role hanya dari data yang dikirim sendiri.",
"Bukti: auth.service.ts dan slide 7."),
("C","16","Bagaimana customer dan admin dipisahkan?",
"Menjelaskan pembatasan berbasis role pada frontend dan backend.",
["Admin login menggunakan email serta password yang dicocokkan dengan bcrypt.",
"Login Google dipaksa membuat role CUSTOMER.",
"AdminRoute memblokir pengguna non-admin.",
"RolesGuard memeriksa metadata @Roles(Role.ADMIN) pada endpoint.",
"JwtAuthGuard memastikan token valid sebelum role diperiksa."],
"Pemisahan memblokir akses baik dari URL UI maupun panggilan API.",
"Bukti: slide 3 dan 7."),
("C","17","Bagaimana field ilegal pada JSON ditolak?",
"Menjelaskan validasi DTO dan perhitungan server.",
["ValidationPipe mengaktifkan whitelist sehingga field tidak dikenal dicatat sebagai ilegal.",
"forbidNonWhitelisted menghasilkan HTTP 400 sebelum data mencapai service.",
"DTO menggunakan class-validator untuk tipe dan kelengkapan field.",
"Harga dan total tidak dipercayakan pada input klien; server menghitung ulang dari database."],
"Mencegah injeksi role, manipulasi harga, dan properti tak dikenal.",
"Bukti: main.ts, DTO, dan slide 7."),
("C","18","Bagaimana checkout atomik mencegah overselling?",
"Menjelaskan urutan transaksi pada pesanan yang selesai.",
["OrdersService membungkus seluruh proses dalam prisma.$transaction.",
"Server membaca stok terkini dan membandingkan dengan quantity keranjang.",
"Bila stok cukup, setiap varian menjalankan decrement.",
"Alamat dan item dibuat sebagai snapshot, Payment dibuat, dan cart dikosongkan.",
"Bila ada kekurangan, seluruh perubahan di-rollback."],
"Permintaan checkout yang gagal tidak meninggalkan stok minus atau pesanan setengah jadi.",
"Bukti: orders.service.ts dan slide 8."),
("C","19","Mengapa nota pesanan lama tidak berubah setelah produk diedit?",
"Menjelaskan snapshot immutable pada pesanan.",
["Order menyimpan shippingAddressSnapshot dari alamat saat pembelian.",
"OrderItem menyimpan nama, SKU, size, color, dan price pada saat transaksi.",
"Relasi variant memakai onDelete SetNull sehingga riwayat tidak hilang.",
"Produk dengan riwayat dapat memakai soft-delete isActive false."],
"Administrasi dan pelaporan tetap dapat mencocokkan nota lama dengan kondisi saat pembelian.",
"Bukti: schema.prisma dan slide 8/11."),
("C","20","Apa yang terjadi jika pesanan dibatalkan atau bukti ditolak?",
"Membedakan stok reservasi dan pengembalian stok.",
["Bukti ditolak mengubah status payment menjadi REJECTED dan menyimpan rejectionReason.",
"Order kembali ke WAITING_PAYMENT agar customer dapat mengunggah bukti baru.",
"Stok tetap reservasi dalam kasus penolakan bukti.",
"Bila pesanan dibatalkan, sistem melakukan increment quantity untuk setiap varian.",
"Stock rollback dijalankan dalam transaksi dan status berubah menjadi CANCELLED."],
"Penolakan dapat diperbaiki tanpa membuka stok, sedangkan pembatalan mengembalikan stok.",
"Bukti: payments.service.ts dan orders.service.ts."),
("C","21","Bagaimana bukti pembayaran disimpan dan diverifikasi?",
"Menjelaskan alur unggah, validasi, dan keputusan admin.",
["Frontend mengirim FormData ke endpoint payments.",
"Multer membatasi ukuran 3 MB dan format JPG/JPEG/PNG/WEBP.",
"File disimpan pada backend/uploads/proofs/.",
"Admin melihat bukti dan memilih Setujui atau Tolak beserta alasan.",
"Status payment dan order diperbarui secara sinkron."],
"Verifikasi tetap manual, terstruktur, dan dapat dilacak.",
"Bukti: slide 8 dan payments module."),

("D","22","Apa tanggung jawab Orang Pertama?",
"Menjelaskan kontribusi fondasi project.",
["Mengatur monorepo, environment, Laragon, dan Prisma.",
"Merancang 12 tabel, 4 enum, dan seed.",
"Mengkonfigurasi main.ts, CORS, ValidationPipe, interceptor, filter, dan Swagger.",
"Membangun autentikasi, guard, role, kategori, dan produk."],
"Orang Pertama menjadi fondasi database, keamanan, dan katalog.",
"Bukti: slide 7."),
("D","23","Apa tanggung jawab Orang Kedua?",
"Menjelaskan kontribusi transaksi dan analitik.",
["Membangun cart, address, dan shipping.",
"Membangun checkout atomik, snapshot, dan rollback.",
"Membangun upload dan verifikasi pembayaran.",
"Membangun Dashboard reports dan agregasi MySQL."],
"Orang Kedua memastikan proses belanja dan pembayaran tetap konsisten.",
"Bukti: slide 8."),
("D","24","Apa tanggung jawab Orang Ketiga?",
"Menjelaskan kontribusi frontend pelanggan.",
["Merancang sistem desain monokrom dan responsivitas.",
"Membangun AuthContext dan CartContext.",
"Menyusun Axios interceptor dan route protection.",
"Membangun Landing, Catalog, Detail, Cart, Checkout, Order, dan Profile."],
"Orang Ketiga mengubah API backend menjadi pengalaman belanja yang mudah digunakan.",
"Bukti: slide 9."),
("D","25","Apa tanggung jawab Orang Keempat?",
"Menjelaskan kontribusi admin dan AI.",
["Membangun portal admin, layout, sidebar, dan halaman manajemen.",
"Mengintegrasikan Gemini melalui AiModule.",
"Membangun Stylist widget dan Size Advisor.",
"Melakukan build test, live API testing, dokumentasi, dan presentasi."],
"Orang Keempat menghubungkan kemampuan AI dan operasional admin.",
"Bukti: slide 10."),
("D","26","Mengapa pembagian empat anggota dilakukan?",
"Menjelaskan keuntungan pembagian kerja paralel.",
["Anggota pertama memegang fondasi database dan akses.",
"Anggota kedua memegang alur transaksi.",
"Anggota ketiga memegang frontend pelanggan.",
"Anggota keempat memegang admin, AI, dan QA."],
"Setiap anggota memiliki batas tanggung jawab sehingga integrasi dapat dilakukan melalui API dan skema yang jelas.",
"Bukti: laporan Bab 2."),

("E","27","Bagaimana alur frontend berkomunikasi dengan backend?",
"Menjelaskan Axios, token, dan format respon.",
["api.ts menyimpan wrapper typed untuk auth, produk, order, payment, dan AI.",
"Request interceptor menambahkan Authorization Bearer dari localStorage.",
"Response 401 menghapus sesi.",
"Backend mengembalikan format sukses atau error yang diseragamkan oleh interceptor/filter.",
"React memperbarui context atau menampilkan UI sesuai data respons."],
"Komunikasi menjadi konsisten dan dapat ditangani tanpa akses database langsung.",
"Bukti: slide 4 dan frontend/services/api.ts."),
("E","28","Bagaimana seamless redirect Guest bekerja?",
"Menjelaskan peristiwa saat Guest klik detail lalu login.",
["ProductCard atau ProtectedRoute membaca status isAuthenticated.",
"Karena Guest, URL disimpan pada /login?redirect=/products/:slug.",
"LoginPage memvalidasi redirect agar aman dan tidak menuju domain eksternal.",
"Setelah Google login berhasil, aplikasi navigate ke redirectTarget.",
"Detail produk terbuka dan stok dapat ditampilkan."],
"Mengurangi hambatan login tanpa memaksa pengguna mencari produk kembali.",
"Bukti: slide 9."),
("E","29","Bagaimana keranjang dan subtotal diperbarui?",
"Menjelaskan CartContext serta validasi backend.",
["CartProvider menyimpan refreshCart, addItem, updateQuantity, removeItem, dan clearCart.",
"Setiap perubahan memanggil API agar keranjang tetap persisten.",
"Backend mengecek varian aktif dan stok live.",
"Server menghitung subtotal tanpa mengizinkan kuantitas melebihi stok.",
"Frontend memperbarui cartCount dan subtotal."],
"Keranjang antara browser dan database tetap sinkron.",
"Bukti: CartContext dan CartService."),
("E","30","Bagaimana katalog memungkinkan pencarian dan filter?",
"Menjelaskan alur dari UI sampai data publik.",
["Guest dapat memasukkan kata kunci atau memilih kategori.",
"Frontend mengirim parameter search, category, sort, dan pagination.",
"ProductsService mencari produk aktif dan data varian ringkas.",
"Backend mengembalikan hasil yang aman untuk Guest.",
"Frontend merender kartu katalog beserta status tombol detail."],
"Pencarian membantu discovery tanpa membocorkan detail inventaris.",
"Bukti: CatalogPage dan ProductsService."),
("E","31","Bagaimana foto produk ditangani jika aset eksternal gagal?",
"Menjelaskan pemetaan URL dan fallback frontend.",
["getFullImageUrl memeriksa apakah URL merupakan aset lokal.",
"Jika sesuai, URL diarahkan ke frontend/public/images/products/.",
"Jika URL berasal dari backend, dipetakan ke http://localhost:5000/uploads/.",
"Jika nilai gambar tidak tersedia, dipakai DEFAULT_PRODUCT_IMAGE.",
"Hasilnya dapat digunakan pada kartu atau galeri produk."],
"Pengalaman gambar tetap stabil meskipun sumber utama bermasalah.",
"Bukti: utils/formatters.ts."),
("E","32","Apa kegunaan komponen UI reusable?",
"Menjelaskan konsistensi desain dan aksesibilitas.",
["Navbar, Footer, AdminSidebar, dan layouts mengatur kerangka halaman.",
"Button, InputField, Modal, StatusBadge, dan LoadingSpinner dipakai berulang.",
"Modal mendukung keyboard Escape dan pola dialog yang konsisten.",
"Status badge membedakan waiting, processing, shipped, completed, dan cancelled."],
"Komponen reusable mengurangi duplikasi kode dan menjaga tampilan konsisten.",
"Bukti: frontend/src/components."),

("F","33","Bagaimana Gemini AI mencegah halusinasi data katalog?",
"Menjelaskan fungsi function calling dan sumber data.",
["AI tidak menerima seluruh katalog sebagai fakta statis.",
"Gemini memiliki tool searchCatalogProducts, getProductStockSummary, dan getShippingZones.",
"Tool menjalankan Prisma query ke MySQL.",
"Kartu produk pada widget dibentuk dari collectedProducts hasil query.",
"Harga, nama, dan stok dapat ditelusuri ke data database."],
"Gemini berperan sebagai penafsir pertanyaan, bukan sebagai penyimpan data produk.",
"Bukti: AiService dan AiStylistWidget."),
("F","34","Bagaimana AI Size Advisor menentukan ukuran?",
"Menjelaskan matriks stok dan JSON terstruktur.",
["Backend membaca ukuran, warna, dan stok varian untuk satu produk.",
"Backend membuat sizePool yang hanya berisi ukuran milik produk.",
"Gemini dipaksa mengembalikan JSON berdasarkan responseJsonSchema.",
"Hasil divalidasi ulang di server agar ukuran dan warna ada pada data asli.",
"Tombol Terapkan Ukuran menyesuaikan warna bila stok warna awal habis."],
"Rekomendasi tidak membimbing customer ke ukuran yang kosong.",
"Bukti: AiService.recommendSize dan SizeAdvisorModal."),
("F","35","Bagaimana ketahanan AI menghadapi error 503, 429, atau API key kosong?",
"Menjelaskan lapisan limit, fallback model, dan fallback lokal.",
["Rate limiter membatasi maksimum 20 permintaan per 60 detik per user/IP.",
"generateWithModelFallback mencoba model cadangan bila terjadi 503, 429, atau 404.",
"Model fallback mencakup gemini-3.5-flash dan gemini-2.5-flash.",
"Jika API key kosong atau semua gagal, pencarian katalog lokal dan ukuran deterministik digunakan.",
"Error 500 dapat dicegah untuk skenario pembatasan yang dirancang."],
"Ketersediaan fitur tetap lebih baik meskipun layanan eksternal bermasalah.",
"Bukti: AiService dan slide 10."),
("F","36","Apa hasil pengujian yang sudah benar-benar dijalankan?",
"Membedakan pengujian CLI/API dengan pengujian manual.",
["Backend nest build lulus dengan exit code 0.",
"Frontend tsc dan Vite build lulus.",
"Live endpoint AI Stylist mengembalikan HTTP 200 dan produk Formal nyata.",
"Skenario Guest-to-Login-to-Detail, checkout, upload bukti, dan admin telah diterapkan, tetapi diuji secara interaktif/manual.",
"Belum ada unit atau E2E suite otomatis Jest/Playwright."],
"Perlu jujur menyatakan status pengujian agar tidak mengklaim pengujian otomatis.",
"Bukti: slide 12."),
("F","37","Apa kelebihan FORME dibanding marketplace dan CMS?",
"Menjelaskan perbandingan nilai tambah.",
["Marketplace memiliki banyak penjual dan potongan, sedangkan FORME fokus single-brand.",
"FORME memiliki custom ACID transaction dan snapshotting.",
"AI terhubung langsung ke stok, ongkir, dan ukuran MySQL.",
"BCA/QRIS manual menghemat fee gateway pada tahap MVP.",
"CMS umumnya bergantung pada plugin pihak ketiga untuk banyak fitur."],
"Keunggulan utama adalah kendali, integritas, dan personalisasi.",
"Bukti: slide 13."),
("F","38","Apa keterbatasan dan prioritas pengembangan produksi?",
"Menjelaskan risiko yang harus ditangani sebelum rilis publik.",
["Belum ada cron auto-cancel untuk pesanan WAITING_PAYMENT.",
"CORS development masih terlalu permisif.",
"Folder bukti publik perlu dipindahkan ke akses privat atau object storage.",
"Verifikasi pembayaran manual bergantung pada ketersediaan admin.",
"Automated testing belum tersedia."],
"Prioritas pertama adalah keamanan jaringan, keamanan bukti, dan pengembalian stok otomatis.",
"Bukti: slide 14."),
("F","39","Apa fitur lanjutan yang direkomendasikan untuk Admin dan AI?",
"Menjelaskan roadmap setelah MVP.",
["Menambah AI copywriter untuk deskripsi produk.",
"Menambah insight dashboard harian.",
"Menambah AI Vision untuk pengecekan awal bukti transfer.",
"Menambah payment gateway opsional bila volume dan kebutuhan meningkat.",
"Menambah Jest untuk unit test dan Playwright untuk E2E."],
"Ekspansi dilakukan tanpa mengorbankan kontrol dan integritas data.",
"Bukti: laporan Bab 5 dan slide 14."),
("F","40","Apa pesan penutup yang disarankan untuk presentasi?",
"Memberikan ringkasan yang menekankan pencapaian dan keterbatasan.",
["Sampaikan bahwa FORME menggabungkan single-brand D2C, sistem transaksi, dan AI.",
"Soroti bukti teknis seperti ACID transaction, snapshot, RBAC, dan Function Calling.",
"Akui keterbatasan testing, cron, CORS, dan penyimpanan bukti secara transparan.",
"Akhiri dengan kesiapan demo aplikasi dan kode sumber.",
"Undang dosen atau audiens mengajukan pertanyaan spesifik."],
"Keterbukaan atas batas proyek menunjukkan penguasaan akademik dan profesional.",
"Bukti: struktur slide 14."),
("G","41","Database apa yang digunakan FORME, dan mengapa memilih MySQL?",
"Menjelaskan pilihan database berdasarkan bentuk data dan kebutuhan transaksi e-commerce.",
["FORME menggunakan MySQL sebagai database relasional; pada pengembangan lokal, database dijalankan melalui Laragon.",
"Data seperti pengguna, alamat, produk, varian, keranjang, pesanan, dan pembayaran memiliki hubungan yang jelas.",
"Relasi, foreign key, unique constraint, dan index membantu menjaga konsistensi serta mempercepat pencarian yang umum dilakukan aplikasi.",
"Transaksi checkout perlu menyimpan perubahan stok, pesanan, item, dan pembayaran secara konsisten; model relasional mendukung kebutuhan tersebut.",
"Data terstruktur dan laporan seperti omzet, stok, serta produk terlaris juga cocok dikelola dan diagregasi di MySQL."],
"MySQL dipilih karena cocok dengan data FORME yang saling berelasi dan alur transaksi yang harus konsisten; pilihan ini bukan berarti NoSQL tidak berguna untuk kebutuhan lain.",
"Bukti: backend/prisma/schema.prisma menggunakan provider mysql; README bagian teknologi dan konfigurasi Laragon."),
("G","42","Apa perbedaan MySQL, Prisma, dan Laragon pada proyek ini?",
"Membedakan database, ORM, dan lingkungan pengembangan yang sering dianggap sebagai hal yang sama.",
["MySQL adalah sistem database yang menyimpan data aplikasi.",
"Prisma ORM adalah lapisan akses data dari backend TypeScript ke MySQL; schema Prisma mendeskripsikan model dan relasi, sedangkan Prisma Client dipakai untuk query.",
"Laragon adalah lingkungan lokal yang membantu menjalankan layanan seperti MySQL saat pengembangan; Laragon bukan database dan tidak menjadi bagian wajib dari arsitektur saat aplikasi dipasang di server produksi.",
"Alurnya: NestJS memanggil Prisma Client, lalu Prisma berkomunikasi dengan server MySQL yang alamatnya ditentukan melalui DATABASE_URL."],
"Pemisahan ini membuat penyimpanan, akses data, dan cara menjalankan layanan lokal memiliki peran yang jelas.",
"Bukti: backend/prisma/schema.prisma, backend/package.json, dan README bagian prasyarat."),
("G","43","Mengapa menggunakan Prisma ORM, bukan menulis semua query SQL secara langsung?",
"Menjelaskan manfaat Prisma terhadap konsistensi dan pemeliharaan kode TypeScript.",
["Schema Prisma menjadi definisi terpusat untuk model, tipe, dan relasi database.",
"Prisma Client menyediakan query bertipe untuk operasi seperti membaca produk, membuat order, dan memperbarui stok.",
"Relasi dapat dibaca melalui API yang konsisten sehingga backend tidak perlu menyusun query SQL berulang untuk setiap operasi umum.",
"Prisma menyediakan dukungan transaksi yang digunakan pada proses checkout.",
"SQL tetap dapat menjadi pilihan untuk query khusus; ORM dipakai agar operasi aplikasi sehari-hari lebih mudah dirawat dan selaras dengan tipe TypeScript."],
"Akses database lebih konsisten untuk tim full-stack TypeScript dan kesalahan bentuk data lebih mudah diketahui saat pengembangan.",
"Bukti: backend/package.json memuat Prisma 6; backend/prisma/schema.prisma dan penggunaan prisma.$transaction."),
("G","44","Mengapa backend menggunakan NestJS?",
"Menjelaskan kesesuaian framework dengan API yang memiliki banyak modul dan aturan akses.",
["NestJS mengorganisasi fitur sebagai module, controller, dan service; proyek memisahkan fitur seperti Auth, Products, Cart, Orders, Payments, Shipping, dan Reports.",
"Controller menangani endpoint HTTP, sedangkan service menjalankan aturan bisnis seperti validasi stok dan checkout.",
"Guard, decorator, dan validation pipe membantu menerapkan autentikasi, role, dan validasi request secara konsisten.",
"Pemisahan tersebut mendukung dokumentasi API melalui Swagger dan memudahkan anggota tim bekerja pada modul berbeda."],
"Struktur backend menjadi lebih mudah dipahami dan dipelihara dibanding menumpuk seluruh endpoint dan aturan bisnis dalam satu bagian kode.",
"Bukti: README struktur backend; backend/package.json; slide arsitektur dan alur pengembangan."),
("G","45","Apa peran React dan Vite, dan mengapa keduanya digunakan bersama?",
"Meluruskan bahwa React dan Vite memiliki fungsi yang berbeda.",
["React digunakan untuk membangun antarmuka sebagai komponen dan halaman, misalnya katalog, detail produk, keranjang, checkout, dan dashboard admin.",
"Vite menyediakan tooling untuk menjalankan server pengembangan serta membangun aset frontend untuk distribusi.",
"Pemisahan komponen React membantu penggunaan ulang UI dan pengelolaan state; Vite mendukung siklus pengembangan frontend yang ringkas.",
"Frontend berkomunikasi dengan backend melalui API dan tidak mengakses database MySQL secara langsung."],
"React menangani tampilan dan interaksi pengguna, sedangkan Vite menangani proses pengembangan serta build aplikasi frontend.",
"Bukti: README bagian teknologi dan struktur frontend; package.json proyek."),
("G","46","Mengapa menggunakan Tailwind CSS?",
"Menjelaskan alasan penggunaan pendekatan utility-first untuk tampilan proyek.",
["Tailwind menyediakan utility class untuk mengatur layout, jarak, warna, tipografi, dan breakpoint langsung pada komponen.",
"Pendekatan ini membantu menjaga palet monokrom dan pola desain tetap konsisten di halaman katalog, customer, dan admin.",
"Utility yang dipakai dekat dengan markup komponen, sehingga perubahan tampilan dapat dilakukan tanpa membuat banyak aturan CSS terpisah.",
"Tailwind mengatur presentasi visual saja; validasi, hak akses, dan aturan transaksi tetap dijalankan aplikasi pada lapisan terkait."],
"Pengembangan tampilan lebih konsisten dan tidak mencampur tanggung jawab styling dengan logika bisnis.",
"Bukti: README bagian karakteristik brand dan teknologi frontend; slide teknologi."),
("G","47","Mengapa login Customer menggunakan Google OAuth?",
"Menjelaskan manfaat autentikasi pihak ketiga dan apa yang tetap menjadi tanggung jawab backend FORME.",
["Customer dapat mendaftar atau masuk menggunakan akun Google tanpa membuat password baru khusus di FORME.",
"Frontend mengirim credential Google ke backend; backend memverifikasi token dan kecocokan client ID sebelum membuat atau memperbarui akun.",
"Backend tetap menetapkan role Customer, menerbitkan JWT FORME, dan mengelola sesi untuk permintaan API berikutnya.",
"Admin tetap menggunakan mekanisme login admin yang terpisah; Google login tidak memberikan hak Admin."],
"Login lebih praktis bagi Customer, sementara keputusan identitas dan role tetap divalidasi oleh backend.",
"Bukti: README bagian akses akun; alur AuthService dan slide keamanan/autentikasi."),
]


def font_setup():
    reg = Path("C:/Windows/Fonts/arial.ttf")
    bold = Path("C:/Windows/Fonts/arialbd.ttf")
    if reg.exists() and bold.exists():
        pdfmetrics.registerFont(TTFont("Arial", str(reg)))
        pdfmetrics.registerFont(TTFont("Arial-Bold", str(bold)))
        return "Arial", "Arial-Bold"
    return "Helvetica", "Helvetica-Bold"


REG, BOLD = font_setup()
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="CoverTitle", parent=styles["Title"], fontName=BOLD, fontSize=27, leading=33,
                         alignment=TA_CENTER, textColor=colors.HexColor("#111827"), spaceAfter=10))
styles.add(ParagraphStyle(name="CoverSub", parent=styles["Normal"], fontName=REG, fontSize=11, leading=16,
                         alignment=TA_CENTER, textColor=colors.HexColor("#4B5563"), spaceAfter=5))
styles.add(ParagraphStyle(name="Category", parent=styles["Heading1"], fontName=BOLD, fontSize=16, leading=20,
                         textColor=colors.HexColor("#111827"), spaceAfter=8))
styles.add(ParagraphStyle(name="Question", parent=styles["Heading2"], fontName=BOLD, fontSize=11.5, leading=15,
                         textColor=colors.HexColor("#111827"), spaceAfter=6))
styles.add(ParagraphStyle(name="Body", parent=styles["Normal"], fontName=REG, fontSize=8.8, leading=12.5,
                         textColor=colors.HexColor("#1F2937")))
styles.add(ParagraphStyle(name="Small", parent=styles["Normal"], fontName=REG, fontSize=8.2, leading=11,
                         textColor=colors.HexColor("#374151")))
styles.add(ParagraphStyle(name="Label", parent=styles["Normal"], fontName=BOLD, fontSize=8.8, leading=12,
                         textColor=colors.HexColor("#1D4ED8")))


def p(text, style="Body"):
    return Paragraph(text, styles[style])


def category_header(code, title):
    table = Table([[p(f"KATEGORI {code}", "Label"), p(title, "Category")]], colWidths=[34*mm, 141*mm])
    table.setStyle(TableStyle([
        ("BACKGROUND",(0,0),(0,0),colors.HexColor("#DBEAFE")),
        ("BACKGROUND",(1,0),(1,0),colors.HexColor("#F8FAFC")),
        ("BOX",(0,0),(-1,-1),0.6,colors.HexColor("#94A3B8")),
        ("VALIGN",(0,0),(-1,-1),"MIDDLE"),
        ("LEFTPADDING",(0,0),(-1,-1),8),
        ("RIGHTPADDING",(0,0),(-1,-1),8),
        ("TOPPADDING",(0,0),(-1,-1),7),
        ("BOTTOMPADDING",(0,0),(-1,-1),7),
    ]))
    return table


def header_footer(canvas, doc):
    canvas.saveState()
    width, height = A4
    canvas.setStrokeColor(colors.HexColor("#CBD5E1"))
    canvas.line(18*mm,14*mm,width-18*mm,14*mm)
    canvas.setFont(REG,8)
    canvas.setFillColor(colors.HexColor("#64748B"))
    canvas.drawString(18*mm,9*mm,"FORME — Q&A dari Laporan & Presentasi")
    canvas.drawRightString(width-18*mm,9*mm,f"Halaman {doc.page}")
    canvas.restoreState()


def build():
    doc = SimpleDocTemplate(
        str(OUTPUT), pagesize=A4,
        rightMargin=18*mm, leftMargin=18*mm, topMargin=16*mm, bottomMargin=18*mm,
        title="Q&A Detail dari Laporan dan Presentasi FORME",
        author="Tim FORME",
    )
    story=[]
    story.append(Spacer(1,25*mm))
    story.append(p("BANK PERTANYAAN & JAWABAN DETAIL","CoverTitle"))
    story.append(p("BERDASARKAN LAPORAN PROYEK DAN PRESENTASI FORME","CoverTitle"))
    story.append(Spacer(1,8*mm))
    story.append(p("47 pertanyaan — konsep, arsitektur, pemilihan teknologi, database, tim, AI, pengujian, dan rencana produksi","CoverSub"))
    story.append(Spacer(1,15*mm))
    summary=Table([
        [p("SUMBER","Label"),p("Laporan 8 halaman","Small"),p("PPT Revisi 14 slide","Small")],
        [p("FORMAT","Label"),p("Pertanyaan, alasan, alur, dan dampak","Small"),p("Siap dibacakan saat presentasi","Small")],
    ],colWidths=[34*mm,70*mm,71*mm])
    summary.setStyle(TableStyle([
        ("BACKGROUND",(0,0),(-1,-1),colors.HexColor("#F8FAFC")),
        ("BOX",(0,0),(-1,-1),0.6,colors.HexColor("#CBD5E1")),
        ("INNERGRID",(0,0),(-1,-1),0.3,colors.HexColor("#E2E8F0")),
        ("VALIGN",(0,0),(-1,-1),"TOP"),
        ("LEFTPADDING",(0,0),(-1,-1),8),
        ("RIGHTPADDING",(0,0),(-1,-1),8),
        ("TOPPADDING",(0,0),(-1,-1),8),
        ("BOTTOMPADDING",(0,0),(-1,-1),8),
    ]))
    story.append(summary)
    story.append(PageBreak())

    current=None
    for code,number,question,purpose,steps,impact,source in qa:
        if code != current:
            if current is not None:
                story.append(Spacer(1,4*mm))
            story.append(category_header(code,dict(categories)[code]))
            current=code

        blocks=[p(f"Q{number}. {question}","Question")]
        why=Table([[p("MENGAPA / TUJUAN","Label"),p(purpose,"Body")]],colWidths=[34*mm,141*mm])
        why.setStyle(TableStyle([
            ("BACKGROUND",(0,0),(0,0),colors.HexColor("#EFF6FF")),
            ("BOX",(0,0),(-1,-1),0.5,colors.HexColor("#BFDBFE")),
            ("VALIGN",(0,0),(-1,-1),"TOP"),
            ("LEFTPADDING",(0,0),(-1,-1),7),
            ("RIGHTPADDING",(0,0),(-1,-1),7),
            ("TOPPADDING",(0,0),(-1,-1),6),
            ("BOTTOMPADDING",(0,0),(-1,-1),6),
        ]))
        blocks.append(why)
        blocks.append(Spacer(1,3*mm))
        blocks.append(p("JAWABAN DETAIL","Label"))
        for step in steps:
            blocks.append(Paragraph("• "+step,styles["Body"]))
        blocks.append(Spacer(1,2*mm))
        detail=Table([
            [p("Dampak","Label"),p(impact,"Body")],
            [p("Referensi","Label"),p(source,"Small")],
        ],colWidths=[34*mm,141*mm])
        detail.setStyle(TableStyle([
            ("BACKGROUND",(0,0),(0,0),colors.HexColor("#F8FAFC")),
            ("BACKGROUND",(0,1),(0,1),colors.HexColor("#F8FAFC")),
            ("BOX",(0,0),(-1,-1),0.5,colors.HexColor("#CBD5E1")),
            ("INNERGRID",(0,0),(-1,-1),0.3,colors.HexColor("#E2E8F0")),
            ("VALIGN",(0,0),(-1,-1),"TOP"),
            ("LEFTPADDING",(0,0),(-1,-1),7),
            ("RIGHTPADDING",(0,0),(-1,-1),7),
            ("TOPPADDING",(0,0),(-1,-1),6),
            ("BOTTOMPADDING",(0,0),(-1,-1),6),
        ]))
        blocks.append(detail)
        blocks.append(Spacer(1,6*mm))
        story.append(KeepTogether(blocks))

    doc.build(story,onFirstPage=header_footer,onLaterPages=header_footer)
    print(OUTPUT)


if __name__=="__main__":
    build()
