# Panduan Belajar Anggota 1 — Backend, Database, dan Autentikasi

Dokumen ini menjadi panduan belajar untuk cakupan **Anggota 1** pada proyek FORME Fashion E-Commerce. Isinya disusun berdasarkan pembagian tugas dan struktur kode yang ada di repository.

## 1. Batas cakupan belajar

Tanggung jawab Anggota 1 dalam pembagian tugas:

1. Menyiapkan monorepo, konfigurasi `.env`, dan koneksi MySQL melalui Laragon.
2. Merancang 12 model tabel dan 4 enum Prisma, serta memahami `seed.ts`.
3. Menyiapkan konfigurasi global NestJS: CORS, Pipes, Interceptors, Filters, dan Swagger.
4. Memahami autentikasi Google untuk customer, login JWT untuk admin, RBAC Guards, serta API Kategori dan Produk.

Fokusnya adalah **arsitektur backend dasar, rancangan database, autentikasi, dan katalog**. Anggota 1 perlu memahami tabel transaksi agar relasi database masuk akal, tetapi tidak perlu mengambil alih detail implementasi keranjang, checkout, pembayaran, pengiriman, atau laporan yang menjadi bagian tugas anggota lain.

## 2. Peta proyek yang perlu dikenal

Proyek memakai satu repository dengan dua aplikasi utama:

```text
FORME Fashion E-Commerce/
├── backend/   # NestJS API, Prisma, MySQL
├── frontend/  # React + Vite; dipakai untuk menguji integrasi login/katalog
└── package.json
```

| Lokasi | Yang perlu dipelajari |
|---|---|
| `backend/src/main.ts` | Titik awal server dan konfigurasi global NestJS |
| `backend/src/app.module.ts` | Module yang dirangkai menjadi aplikasi |
| `backend/src/core/prisma/` | Koneksi Prisma ke MySQL |
| `backend/prisma/schema.prisma` | 12 model tabel, 4 enum, dan relasinya |
| `backend/prisma/seed.ts` | Data awal untuk database lokal |
| `backend/src/modules/auth/` | Login Google, login admin, dan token JWT |
| `backend/src/common/guards/` | Pemeriksaan login dan role |
| `backend/src/common/decorators/` | Metadata role dan akses data pengguna |
| `backend/src/modules/categories/` | Endpoint dan aturan bisnis kategori |
| `backend/src/modules/products/` | Endpoint dan aturan bisnis katalog produk |
| `backend/.env.example` | Contoh konfigurasi environment, bukan tempat menyimpan secret sungguhan |

Pola dasar request:

```text
Client
  → Controller menerima HTTP request
  → DTO/Pipe memvalidasi input
  → Guard memeriksa akses jika route dilindungi
  → Service menjalankan aturan bisnis
  → Prisma mengakses MySQL
  → Interceptor membungkus response
```

## 3. Prasyarat dan lingkungan kerja

Sebelum masuk materi utama, pastikan memahami:

- Dasar JavaScript/TypeScript: tipe, object, array, import/export, class, dan `async`/`await`.
- Dasar HTTP: method `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, status code, header, dan JSON.
- Dasar database relasional: tabel, primary key, foreign key, unique, index, dan relasi.
- Dasar terminal dan npm.

Untuk menjalankan backend lokal, proyek mengharapkan Node.js versi 18 atau lebih baru dan MySQL Laragon aktif. Contoh konfigurasi ada di `backend/.env.example`.

### Menyiapkan konfigurasi lokal

Jalankan dari folder `backend` di PowerShell:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Kemudian periksa `.env` lokal dan sesuaikan setidaknya `DATABASE_URL`, `GOOGLE_CLIENT_ID`, serta nilai JWT untuk lingkungan pengembangan. Jangan menimpa `.env` yang sudah ada tanpa memeriksa isinya, dan jangan commit `.env` atau kredensial ke Git. Untuk uji login Google dari frontend, Client ID yang digunakan frontend dan backend perlu cocok.

Nilai `DATABASE_URL` pada contoh mengarah ke MySQL lokal dengan database `forme_fashion`. Pastikan database tersebut sudah dibuat dan service MySQL Laragon berjalan sebelum menyalakan backend.

> Gunakan hanya database lokal untuk latihan. Perintah seed penuh di proyek menghapus data yang ada sebelum mengisi data contoh; jangan jalankan pada database penting atau database bersama.

## 4. Modul A — Monorepo, konfigurasi, dan alur server

### Konsep

- **Monorepo**: satu repository menyimpan lebih dari satu aplikasi terkait.
- `backend/` dan `frontend/` memiliki `package.json` masing-masing karena dependensi dan perintahnya berbeda.
- `backend/src/main.ts` membuat aplikasi NestJS dan mengatur server.
- `AppModule` menggabungkan module fitur seperti Auth, Categories, dan Products.
- `PrismaModule` menyediakan PrismaService agar module lain dapat mengakses database.

### Yang perlu dipahami di proyek

1. `main.ts` memulai aplikasi melalui `NestFactory.create(...)`.
2. `app.setGlobalPrefix('api')` membuat route API memakai prefix `/api`.
3. `app.listen(...)` menjalankan server di port dari environment, dengan fallback port lokal.
4. `AppModule` mengimpor `ConfigModule` dan module fitur.
5. `PrismaService` memperluas `PrismaClient`, membuka koneksi saat module dimulai, lalu memutus koneksi saat aplikasi ditutup.

### Latihan

- Gambarkan alur dari `main.ts` ke `AppModule`, lalu ke `AuthModule` dan `PrismaModule`.
- Jelaskan perbedaan tugas `Module`, `Controller`, dan `Service`.
- Temukan script root dan backend yang menjalankan server atau build. Jangan mengubah script dulu; cukup jelaskan fungsi setiap perintah.

## 5. Modul B — MySQL, Prisma, model, dan relasi

### Mengapa menggunakan Prisma?

Prisma adalah ORM yang membantu aplikasi TypeScript berinteraksi dengan database menggunakan client bertipe. `schema.prisma` menjadi definisi model database dan relasi; Prisma Client yang dihasilkan kemudian dipakai melalui `PrismaService`.

Bagian awal `schema.prisma` mendefinisikan:

- `datasource`: database yang digunakan, di proyek ini MySQL dengan URL dari `DATABASE_URL`.
- `generator`: client Prisma yang harus dihasilkan.
- `enum`: kumpulan pilihan nilai yang dibatasi.
- `model`: struktur tabel beserta field, constraint, dan relasinya.

### Empat enum di schema saat ini

| Enum | Kegunaan |
|---|---|
| `Role` | Peran akun: `ADMIN` atau `CUSTOMER` |
| `OrderStatus` | Tahap pesanan dari menunggu pembayaran sampai selesai/dibatalkan |
| `PaymentStatus` | Tahap pembayaran, misalnya menunggu atau sudah dibayar |
| `PaymentMethod` | Metode pembayaran, yaitu transfer bank atau QRIS |

Enum transaksi perlu dikenali karena bagian dari desain database, tetapi alur bisnis transaksi bukan fokus implementasi Anggota 1.

### Dua belas model tabel

| Model | Fungsi ringkas |
|---|---|
| `User` | Identitas akun, email, password hash, dan role |
| `Address` | Alamat yang terhubung ke pengguna dan zona pengiriman |
| `ShippingZone` | Zona serta tarif pengiriman |
| `Category` | Kategori katalog |
| `Product` | Informasi utama produk dan kategori |
| `ProductImage` | Gambar-gambar milik produk |
| `ProductVariant` | SKU, ukuran, warna, harga, dan stok produk |
| `Cart` | Keranjang milik satu pengguna |
| `CartItem` | Varian dan jumlah item di keranjang |
| `Order` | Ringkasan pesanan, nilai, dan snapshot alamat |
| `OrderItem` | Snapshot produk/varian dan jumlah saat pemesanan |
| `Payment` | Informasi metode, status, dan bukti pembayaran |

### Relasi penting untuk dipahami

```text
User       1 ── banyak Address
User       1 ── 0/1 Cart
User       1 ── banyak Order
ShippingZone 1 ── banyak Address dan Order
Category   1 ── banyak Product
Product    1 ── banyak ProductImage dan ProductVariant
Cart       1 ── banyak CartItem
Order      1 ── banyak OrderItem
Order      1 ── 0/1 Payment
```

Relasi ditulis di Prisma dengan field relasi seperti `category Category` pada model `Product` dan pasangan foreign key seperti `categoryId`. Baca pasangan field dan atribut `@relation(...)` langsung di schema.

### Notasi Prisma yang wajib dikenali

- `@id`: primary key.
- `@default(...)`: nilai default, misalnya ID, tanggal dibuat, atau status awal.
- `@unique`: mencegah nilai duplikat, misalnya email, slug, SKU, atau nomor pesanan.
- `?`: field opsional.
- `[]`: relasi ke banyak record.
- `@relation(fields: [...], references: [...])`: menghubungkan foreign key ke primary key model lain.
- `onDelete: Cascade`: record terkait ikut terhapus sesuai aturan relasi.
- `onDelete: SetNull`: foreign key terkait menjadi `null` bila record target dihapus.
- `@@index(...)`: membuat index untuk pola pencarian/relasi tertentu.
- `@map` dan `@@map`: memetakan nama field/model Prisma ke nama kolom/tabel di database.
- `@db.Decimal(12, 2)`: tipe decimal database dengan presisi yang ditentukan.

### Latihan database

1. Buka `backend/prisma/schema.prisma`; hitung model dan enum, lalu cocokkan dengan tabel di panduan ini.
2. Pilih `Category` dan `Product`. Jelaskan foreign key, arah relasi, dan kenapa `slug` unik.
3. Bandingkan `Product`, `ProductVariant`, dan `ProductImage`. Terangkan mengapa ukuran/warna/stok tidak disimpan sebagai satu field pada produk utama.
4. Temukan contoh field opsional, index, default, dan aturan penghapusan.
5. Gambarkan relasi memakai kertas atau diagram; jangan mulai mengedit schema sebelum dapat menjelaskan konsekuensinya pada tabel lain.

## 6. Modul C — Migrasi, Prisma Client, dan seed

### Istilah

- **Prisma Client**: kode TypeScript hasil generate berdasarkan schema.
- **Migration**: catatan perubahan struktur database yang dapat diterapkan secara konsisten.
- **Seed**: pengisian data awal untuk membantu pengembangan atau pengujian.
- **Upsert**: membuat record jika belum ada, atau memperbarui jika sudah ada.

### Script yang tersedia

Jalankan dari folder `backend`:

```powershell
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run prisma:seed:catalog
npm run prisma:studio
```

Makna umumnya:

- `prisma:generate`: menghasilkan Prisma Client.
- `prisma:migrate`: membuat/menerapkan migration development; Prisma dapat meminta nama migration.
- `prisma:seed`: menjalankan `prisma/seed.ts`.
- `prisma:seed:catalog`: menjalankan seed dengan opsi katalog saja.
- `prisma:studio`: membuka alat visual untuk melihat data.

Periksa script di `backend/package.json` sebelum menjalankannya agar memahami perintah yang benar-benar dieksekusi.

### Membaca `seed.ts`

Seed proyek saat ini mencakup akun admin lokal, zona pengiriman, kategori, produk, gambar, dan varian. Perhatikan tiga pola:

1. **Urutan penghapusan**: pada seed penuh, data dihapus dalam urutan yang memperhatikan foreign key.
2. **Data saling bergantung**: kategori perlu dibuat sebelum produk yang memakai `categoryId`.
3. **Seed katalog**: menggunakan `upsert` untuk kategori dan memeriksa slug produk agar data katalog tidak selalu dibuat ulang.

Seed penuh memiliki operasi `deleteMany`; ia dapat menghapus data yang ada di database target. Gunakan hanya pada database lokal khusus latihan yang datanya boleh dihapus. Seed juga membuat akun admin pengembangan dengan password yang didefinisikan di kode; jangan gunakan konfigurasi tersebut untuk produksi. Jangan menyalin password atau secret ke dokumen, chat publik, atau repository.

### Latihan

- Telusuri `main()` dalam `seed.ts` dan tulis urutan data yang dibuat.
- Cari record yang dibuat dengan `create`, `upsert`, dan nested `create`.
- Jelaskan mengapa kategori dibuat sebelum produk dan mengapa produk menyimpan `categoryId`.
- Jalankan seed hanya setelah memastikan koneksi menuju database lokal yang aman untuk diubah.

## 7. Modul D — Konfigurasi global NestJS

Konfigurasi utama berada di `backend/src/main.ts`. Pelajari fungsi tiap komponen berikut.

### CORS

CORS adalah aturan browser mengenai origin mana yang boleh membaca response API. Backend mengatur origin, credentials, method, dan header.

**Catatan membaca implementasi saat ini:** komentar di kode menyebut dukungan localhost, tetapi callback juga mengizinkan origin pada cabang `else`. Artinya, konfigurasi saat ini tidak membatasi origin hanya ke localhost. Pahami efeknya dan diskusikan pembatasan origin yang tepat sebelum aplikasi dipakai di lingkungan publik. CORS bukan pengganti autentikasi atau otorisasi.

### Global prefix

`app.setGlobalPrefix('api')` menambahkan `/api` ke route aplikasi. Contoh controller `@Controller('auth')` menjadi route seperti `/api/auth/...`.

### Validation Pipe

`ValidationPipe` global mengatur validasi DTO:

- `whitelist: true`: field yang tidak memiliki aturan validasi DTO dibuang.
- `forbidNonWhitelisted: true`: request dengan field yang tidak diizinkan ditolak.
- `transform: true`: input dapat dikonversi ke tipe DTO.
- `enableImplicitConversion`: mengizinkan konversi tipe tertentu berdasarkan tipe DTO.

Contoh aturan validasi dapat dilihat di `backend/src/modules/categories/dto/` dan `backend/src/modules/products/dto/`.

### Interceptor

`TransformInterceptor` membungkus response sukses dengan format yang seragam, seperti `success`, `statusCode`, `message`, `data`, dan `timestamp`. Ia juga mempertahankan `message` dan `data` dari response service jika tersedia.

### Exception Filter

`AllExceptionsFilter` mengubah exception menjadi response error terstruktur. Exception HTTP menggunakan status yang sesuai; error tak terduga dicatat melalui logger dan dikembalikan sebagai error server.

### Swagger

Swagger dibuat dari metadata controller/DTO dan tersedia di `/api/docs`. Dokumentasi mendukung skema Bearer JWT agar endpoint terlindungi dapat diuji dengan token.

### Latihan

- Jelaskan perbedaan tugas Pipe, Guard, Interceptor, dan Exception Filter.
- Gunakan Swagger lokal untuk menemukan endpoint serta melihat request/response schema.
- Kirim input yang valid dan tidak valid ke endpoint DTO di lingkungan lokal; amati status code dan format respons.

## 8. Modul E — Autentikasi Google dan JWT admin

### Istilah yang berbeda

- **Autentikasi** menjawab: “Siapa pengguna ini?”
- **Otorisasi** menjawab: “Apa yang boleh dilakukan pengguna ini?”
- **Google ID token** membuktikan identitas dari Google kepada backend.
- **JWT aplikasi** diterbitkan backend FORME dan dikirim client pada request berikutnya.
- **Bearer token** adalah cara mengirim token pada header `Authorization`.

### Login Google untuk customer

Alur implementasi yang perlu dipahami:

```text
Frontend mendapat credential Google
  → POST /api/auth/google
  → backend memverifikasi ID token memakai Google Client ID
  → backend memastikan email terverifikasi
  → backend mencari/membuat akun CUSTOMER
  → backend menerbitkan JWT FORME
  → client menerima accessToken dan data pengguna
```

Backend memakai `GOOGLE_CLIENT_ID` untuk memastikan token ditujukan untuk aplikasi yang benar. Credential Google tidak sama dengan JWT FORME. Endpoint ini menolak akun ber-role admin agar admin menggunakan jalur login admin.

### Login admin dengan JWT

```text
POST /api/auth/login
  → cari akun admin berdasarkan email
  → bandingkan password dengan password hash
  → backend menerbitkan JWT
  → client mengirim Authorization: Bearer <token>
```

JWT berisi `sub` (ID pengguna), `email`, dan `role`. `JWT_SECRET` digunakan untuk menandatangani/verifikasi token dan `JWT_EXPIRES_IN` mengatur masa berlaku. Jangan menaruh secret sungguhan di source code atau commit `.env`. Kode saat ini memiliki fallback secret jika konfigurasi tidak tersedia; kenali perilaku tersebut, dan jangan menganggap fallback aman untuk deployment.

### File yang dibaca berurutan

1. `backend/src/modules/auth/auth.controller.ts`: route dan DTO yang diterima.
2. `backend/src/modules/auth/auth.service.ts`: verifikasi Google, pemeriksaan password admin, serta pembuatan token.
3. `backend/src/modules/auth/auth.module.ts`: pemasangan Passport, JwtModule, dan strategi.
4. `backend/src/modules/auth/jwt.strategy.ts`: ekstraksi dan validasi token pada request.
5. `backend/src/common/guards/jwt-auth.guard.ts`: menolak request tanpa pengguna valid.
6. `backend/src/common/decorators/current-user.decorator.ts`: cara mengambil pengguna dari request.

### Latihan autentikasi

- Jelaskan mengapa password disimpan sebagai hash, bukan teks biasa.
- Tunjukkan perbedaan credential Google dan access token JWT aplikasi.
- Jelaskan kegunaan `sub`, `email`, dan `role` pada payload.
- Pahami mengapa token valid saja belum cukup: strategi juga mencari kembali pengguna di database.
- Uji endpoint login hanya di lokal dan jangan tempel token ke dokumen atau chat.

## 9. Modul F — RBAC, Kategori, dan Produk

### Alur Role-Based Access Control

RBAC membatasi aksi berdasarkan role. Di proyek:

1. Decorator `@Roles(Role.ADMIN)` menyimpan metadata role yang dibutuhkan route.
2. `JwtAuthGuard` memastikan pengguna telah login dan memuat informasi pengguna.
3. `RolesGuard` membaca metadata dan mencocokkannya dengan `user.role`.
4. Jika role tidak cocok, request ditolak.

Urutan guard penting: `RolesGuard` memerlukan pengguna dari proses autentikasi. Melindungi route hanya dengan role tanpa memverifikasi identitas tidak cukup.

### API Kategori

`CategoriesController` menerima request; `CategoriesService` menjalankan aturan bisnis dan Prisma query.

| Operasi | Akses pada implementasi saat ini |
|---|---|
| `GET /api/categories` | Publik |
| `GET /api/categories/:id` | Publik |
| `POST /api/categories` | Admin |
| `PUT /api/categories/:id` | Admin |
| `DELETE /api/categories/:id` | Admin |

Aturan menarik untuk dipelajari: pembuatan slug, penolakan slug duplikat, kategori aktif/nonaktif, dan pencegahan hapus kategori yang masih memiliki produk.

### API Produk

Controller produk memiliki endpoint publik dan controller admin terpisah.

| Operasi | Akses pada implementasi saat ini |
|---|---|
| `GET /api/products` | Publik; mendukung filter/pencarian/paginasi |
| `GET /api/products/:identifier` | Perlu login JWT, customer atau admin |
| `/api/admin/products/...` | Admin |

Pelajari DTO untuk melihat bentuk data, lalu ikuti validasi dan aturan bisnis di service. Contoh aturan: filter katalog aktif, SKU unik, pengecekan kategori, pembuatan produk beserta gambar/varian dalam transaksi Prisma, update stok, dan penonaktifan produk yang memiliki riwayat order.

### Latihan API

- Buka Swagger di server lokal dan catat endpoint kategori/produk beserta status aksesnya.
- Coba route publik tanpa token.
- Coba route admin tanpa token, dengan token customer, lalu dengan token admin lokal.
- Jelaskan perbedaan `401 Unauthorized` (belum autentikasi/credential tidak valid) dan `403 Forbidden` (sudah dikenali tetapi tidak memiliki izin).
- Buat diagram `Controller → Service → Prisma` untuk operasi membuat kategori.

## 10. Urutan belajar yang disarankan

| Tahap | Materi | Hasil yang harus bisa dijelaskan |
|---|---|---|
| 1 | Struktur monorepo dan TypeScript dasar | Folder, module, controller, service, dan script penting |
| 2 | HTTP dan alur NestJS | Bagaimana request mencapai service dan menjadi response |
| 3 | MySQL dan Prisma | Model, field, key, constraint, serta relasi |
| 4 | Migration dan seed | Cara schema diterapkan dan data lokal disiapkan dengan aman |
| 5 | Konfigurasi global | Fungsi CORS, prefix, Pipe, Interceptor, Filter, Swagger |
| 6 | Google OAuth dan JWT | Perbedaan verifikasi identitas, token aplikasi, dan sesi request |
| 7 | RBAC | Cara guard memutuskan request boleh diteruskan |
| 8 | Kategori dan Produk | Cara DTO, controller, service, dan Prisma bekerja bersama |
| 9 | Review mandiri | Dapat menelusuri satu request dari URL sampai database dan kembali |

Jangan buru-buru menghafal setiap baris kode. Untuk setiap file, tanyakan:

1. File ini bertanggung jawab atas apa?
2. Apa input dan output-nya?
3. File lain mana yang memanggil atau menyediakan dependensinya?
4. Error apa yang dapat terjadi?
5. Bagaimana saya membuktikan perilakunya melalui Swagger atau test lokal?

## 11. Checklist pemahaman Anggota 1

Anggap satu tahap sudah dikuasai bila kamu dapat menjelaskan tanpa menyalin:

- [ ] Monorepo proyek dan cara menjalankan backend secara lokal.
- [ ] Fungsi `.env`, `DATABASE_URL`, `GOOGLE_CLIENT_ID`, dan `JWT_SECRET`.
- [ ] Perbedaan tabel, kolom, primary key, foreign key, unique, dan index.
- [ ] Tujuan setiap 12 model dan 4 enum dalam schema.
- [ ] Cara membaca relasi Prisma dan efek aturan `onDelete`.
- [ ] Fungsi generate, migration, Prisma Client, dan seed.
- [ ] Risiko menjalankan seed penuh pada database yang menyimpan data penting.
- [ ] Perbedaan CORS, validation Pipe, Guard, Interceptor, Filter, dan Swagger.
- [ ] Perbedaan Google ID token dengan JWT yang diterbitkan backend.
- [ ] Alur login admin dan cara role admin membatasi route.
- [ ] Alur endpoint kategori/produk dari DTO sampai Prisma.
- [ ] Cara menguji API lokal tanpa membagikan secret atau token.

## 12. Batas belajar dan cara meminta bantuan

Untuk tetap sesuai pembagian tugas, materi berikut cukup dikenali sebagai bagian dari model/relasi database, tetapi tidak perlu dipelajari implementasi fiturnya secara mendalam: keranjang, checkout, transaksi order, pembayaran, tarif pengiriman, laporan, dan AI. Bila menemukan kode yang melibatkan area tersebut, fokuskan pertanyaan pada dampaknya terhadap schema, konfigurasi global, autentikasi, atau katalog.

Saat belajar, kamu dapat meminta penjelasan dengan pola seperti:

- “Jelaskan relasi `Category` dan `Product` memakai contoh data.”
- “Bimbing saya membaca alur login Google dari controller sampai JWT.”
- “Berikan latihan memahami `RolesGuard`, jangan langsung menuliskan solusinya.”
- “Tanyakan saya kuis tentang `ValidationPipe` dan periksa jawaban saya.”

Tujuan akhirnya bukan hanya menjalankan aplikasi, tetapi mampu menjelaskan alasan struktur backend dibuat seperti itu dan menelusuri satu request dengan percaya diri.
