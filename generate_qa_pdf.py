from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(r"C:\FORME FASHION E-COMMERCE")
OUTPUT = ROOT / "QA_Presentasi_FORME_Detail.pdf"

categories = [
    ("A", "Konsep Bisnis & Aturan Sistem"),
    ("B", "Keamanan, Autentikasi & Validasi Input"),
    ("C", "Database, Transaksi & Integritas Stok"),
    ("D", "Frontend, State Management & UX"),
    ("E", "Integrasi Google Gemini AI"),
    ("F", "Arsitektur & Kesiapan Produksi"),
]

questions = [
    ("A", "1", "Mengapa membangun website single-brand D2C dibanding berjualan di marketplace?",
     "Menjelaskan cara FORME mempertahankan kendali atas pelanggan, harga, identitas, dan pengalaman transaksi.",
     ["Di marketplace, brand bersaing berdampingan dan terpapar perang harga serta potongan platform.",
      "D2C memberi kontrol penuh atas visual Modern Minimalist, katalog, data pelanggan, promosi, dan alur AI Stylist.",
      "Biaya tidak menyertakan komisi marketplace, meskipun biaya operasional dan akuisisi pelanggan tetap ditanggung sendiri."],
     "Customer mengakses katalog dan identitas FORME secara konsisten. Admin mengelola stok, pesanan, pembayaran, dan pengiriman dari satu sistem.",
     "Catatan teknis: React/Vite untuk frontend, NestJS untuk backend, Prisma untuk MySQL, dan integrasi Gemini pada modul AI."),
    ("A", "2", "Mengapa Guest dilarang melihat halaman detail produk?",
     "Menjelaskan perlindungan inventaris sekaligus strategi mengubah pengunjung menjadi akun terverifikasi.",
     ["Detail produk memperlihatkan stok tiap ukuran dan warna, SKU, serta spesifikasi yang sensitif bagi operasional.",
      "Gate login membuat pengguna teridentifikasi sebelum masuk ke transaksi, keranjang, dan checkout.",
      "Customer dapat kembali ke produk tujuan setelah login sehingga login tidak mengulang proses pencarian."],
     "ProtectedRoute menyimpan path asal pada redirect dan JwtAuthGuard melindungi endpoint detail di backend.",
     "Implementasi: ?redirect=/products/:slug, AuthContext, LoginPage, dan products.controller.ts."),
    ("A", "3", "Mengapa pembayaran menggunakan transfer BCA dan QRIS manual?",
     "Menguraikan pilihan biaya rendah pada tahap MVP dan mekanisme verifikasi yang tetap terkontrol.",
     ["Tidak ada biaya gateway dan integrasi awal dapat diselesaikan tanpa menyimpan data kartu.",
      "Customer memilih metode, mengunggah bukti, lalu admin memverifikasi bukti secara manusiawi.",
      "Manual di sini berarti tidak bisa sembarang berubah status: bukti harus diperiksa dan status dicatat."],
     "PaymentStatus dan OrderStatus saling sinkron. Verifikasi membentuk PAID menuju PROCESSING; penolakan mengembalikan pesanan ke WAITING_PAYMENT dan menyimpan alasan.",
     "Implementasi: AdminPaymentsPage.tsx, PaymentsService.verifyPayment(), dan schema Payment."),
    ("A", "4", "Mengapa ongkos kirim memakai tarif flat per zona?",
     "Menjelaskan keseimbangan antara transparansi harga, kecepatan perhitungan, dan MVP tanpa API logistik.",
     ["Tarif adalah Rp15.000 untuk Jabodetabek, Rp25.000 untuk Jawa dan Bali, serta Rp45.000 untuk luar Jawa.",
      "Sistem dapat menghitung ongkir sebelum checkout dan tidak bergantung pada respons layanan pihak ketiga.",
      "Pembeli yang membeli beberapa barang hanya membayar satu tarif zona per pesanan."],
     "Zone dipilih melalui alamat, dipakai saat checkout, dan snapshot ongkir disimpan pada order.",
     "Implementasi: ShippingZone, address.shippingZoneId, dan perhitungan total pada proses checkout."),
    ("B", "5", "Bagaimana alur login Google dan validasi token?",
     "Menjelaskan dari tombol Google di frontend sampai penerbitan JWT milik FORME.",
     ["Frontend mengirim Google credential ke POST /api/auth/google.",
      "Backend memverifikasi credential dengan OAuth2Client.verifyIdToken dan mencocokkan GOOGLE_CLIENT_ID.",
      "Backend memastikan email_verified bernilai true, melakukan user.upsert, memaksa role CUSTOMER, dan membuat cart kosong bila baru.",
      "Jika valid, backend membuat JWT FORME dengan masa berlaku tujuh hari."],
     "Klien tidak dipercaya sebagai sumber identitas. Identitas yang dipakai berasal dari verifikasi server Google.",
     "Implementasi: auth.controller.ts dan AuthService.loginWithGoogle()."),
    ("B", "6", "Bisakah Customer mengakses halaman Admin?",
     "Menjelaskan pertahanan berlapis agar role tidak dapat melewati batas antarmuka maupun API.",
     ["Login Admin menolak akun non-ADMIN dan Customer Google dipaksa role CUSTOMER.",
      "AdminRoute memblokir pengguna non-admin di frontend dan menampilkan halaman 403.",
      "Backend memakai JwtAuthGuard, RolesGuard, dan @Roles(Role.ADMIN) pada seluruh controller Admin."],
     "Mencegah pengguna menyembunyikan, mengubah, atau memanggil endpoint admin meskipun berhasil membuka URL.",
     "Implementasi: auth.service.ts, AdminRoute.tsx, dan roles guard."),
    ("B", "7", "Bagaimana field ilegal seperti role ADMIN atau price 1 dicegah?",
     "Menjelaskan validasi request sebelum data masuk service atau database.",
     ["ValidationPipe global mengaktifkan whitelist dan forbidNonWhitelisted.",
      "Properti yang tidak didefinisikan pada DTO ditolak dengan HTTP 400.",
      "Harga, subtotal, ongkir, dan total dihitung ulang dari data database, bukan dari angka yang dikirim klien."],
     "Client tidak dapat menaikkan role, mengubah harga barang, atau memalsukan total transaksi.",
     "Implementasi: main.ts, class-validator pada DTO, dan pemrosesan server saat checkout."),
    ("B", "8", "Apakah Guest dapat membaca API detail produk dari Postman?",
     "Menjelaskan bahwa proteksi frontend bukan satu-satunya lapisan keamanan.",
     ["Endpoint GET /api/products/:identifier diberi JwtAuthGuard.",
      "Permintaan tanpa bearer token atau token tidak valid ditolak HTTP 401.",
      "Data detail tidak dikirim sampai identitas dan role pengguna tervalidasi."],
     "Menutup penyalahgunaan API meskipun UI frontend dimodifikasi atau diakses lewat alat lain.",
     "Implementasi: Authorization: Bearer <token> pada request dan JwtAuthGuard."),
    ("C", "9", "Bagaimana mencegah overselling jika stok terakhir dibeli bersamaan?",
     "Menjelaskan proses atomik yang memastikan stok dan pesanan tidak keluar dari keadaan konsisten.",
     ["Checkout dibungkus dalam prisma.$transaction.",
      "Server membaca stok terbaru setiap varian dan membandingkannya dengan kuantitas pesanan.",
      "Stok langsung dikurangi dengan decrement; bila ada kekurangan, seluruh transaksi di-rollback."],
     "Dua pembeli tidak dapat sama-sama menerima barang terakhir; satu transaksi berhasil dan transaksi lainnya ditolak.",
     "Implementasi: OrdersService.createOrder()."),
    ("C", "10", "Apakah perubahan produk lama memengaruhi nota pesanan lama?",
     "Menjelaskan snapshot data transaksi agar riwayat tidak berubah saat katalog diperbarui.",
     ["Order menyimpan shippingAddressSnapshot.",
      "OrderItem menyimpan nama produk, SKU, ukuran, warna, dan harga saat transaksi.",
      "Relasi ke varian memakai onDelete SetNull dan penghapusan produk menggunakan soft-delete bila sudah memiliki riwayat."],
     "Invoice lama tetap dapat ditelusuri meskipun nama, harga, atau produk master berubah kemudian.",
     "Implementasi: schema.prisma dan ProductsService.delete()."),
    ("C", "11", "Apa dampak penolakan bukti atau pembatalan pesanan terhadap stok?",
     "Menjelaskan perbedaan reservasi saat bukti ditolak dan pengembalian stok saat pesanan dibatalkan.",
     ["Penolakan bukti mengembalikan status ke WAITING_PAYMENT dan menyimpan rejectionReason; stok tetap reservasi.",
      "Customer dapat mengunggah bukti baru selama pesanan belum dibatalkan.",
      "Pembatalan menjalankan increment jumlah pada seluruh item dalam transaksi dan mengubah status menjadi CANCELLED."],
     "Penolakan tidak menciptakan overselling, sedangkan pembatalan mengembalikan barang ke stok tersedia.",
     "Implementasi: PaymentsService.verifyPayment() dan OrdersService.updateOrderStatus()."),
    ("C", "12", "Mengapa harga memakai Decimal(12,2) bukan Float atau Int?",
     "Menjelaskan kebutuhan presisi keuangan untuk total dan penghindaran galat pembulatan.",
     ["Float biner dapat menghasilkan galat pada desimal ketika dijumlahkan atau dibulatkan.",
      "Int mengurangi fleksibilitas dan memaksa konversi satuan yang rawan salah.",
      "Decimal(12,2) menyimpan jumlah eksak hingga 12 digit total dan dua digit desimal."],
     "Subtotal, ongkir, dan totalAmount konsisten dan dapat ditagihkan secara akurat.",
     "Implementasi: basePrice, price, snapshot, shippingCost, dan amount pada schema Prisma."),
    ("C", "13", "Apakah angka Dashboard Admin real atau dihitung dari data dummy?",
     "Menjelaskan bahwa setiap metrik utama berasal dari query MySQL real-time.",
     ["Omzet dijumlahkan dari pesanan PROCESSING, SHIPPED, dan COMPLETED.",
      "Grafik tujuh hari dihitung dari paidOrders.",
      "Stok menipis mengambil varian aktif dengan stock <= 5.",
      "Produk terlaris dihitung dengan orderItem.groupBy."],
     "Dashboard mempresentasikan kondisi operasional terkini dan tidak mengandalkan angka statis di frontend.",
     "Implementasi: ReportsService.getDashboardMetrics() dan Promise.all."),
    ("D", "14", "Bagaimana seamless redirect bekerja?",
     "Menjelaskan pengalaman Guest yang diarahkan ke login lalu kembali tepat ke produk tujuan.",
     ["Klik detail menyimpan URL asal pada /login?redirect=/products/:slug.",
      "LoginPage memvalidasi redirect agar diawali / dan menolak // serta jalur /admin.",
      "Setelah login berhasil, pengguna diarahkan ke produk asli bukan halaman katalog umum."],
     "Mengurangi hambatan konversi dan mencegah open redirect.",
     "Implementasi: ProductCard, ProtectedRoute, dan LoginPage."),
    ("D", "15", "Bagaimana JWT disimpan dan dikirim oleh React?",
     "Menjelaskan siklus token dari login hingga pemanggilan API dan logout pada respons 401.",
     ["Sukses login menyimpan accessToken pada localStorage sebagai forme_token.",
      "Axios request interceptor menambahkan Authorization: Bearer <token> setiap request.",
      "Respons 401 menghapus sesi agar pengguna tidak tetap dianggap login."],
     "Konsumen API menerima identitas yang sama baik pengguna membuka aplikasi lewat UI atau memperbarui halaman.",
     "Implementasi: AuthContext.tsx dan services/api.ts."),
    ("D", "16", "Bagaimana unggahan bukti bayar dan foto produk ditangani?",
     "Menjelaskan dua jalur aset berbeda: bukti pelanggan dan foto katalog.",
     ["Bukti dipratinjau di frontend lalu dikirim sebagai FormData ke endpoint pembayaran.",
      "Multer membatasi ukuran 3 MB dan tipe jpg, jpeg, png, atau webp.",
      "Foto produk dipetakan ke aset lokal atau server upload melalui getFullImageUrl."],
     "Validasi format melindungi server dan pemformatan URL menjaga tampilan aset tetap konsisten.",
     "Implementasi: OrderDetailPage.tsx, payments.controller.ts, dan formatters.ts."),
    ("E", "17", "Mengapa memakai Google Gemini daripada FAQ statis atau AI lain?",
     "Menjelaskan alasan teknologi, ekosistem, dan kebutuhan menjawab pertanyaan katalog secara dinamis.",
     ["Proyek sudah menggunakan ekosistem Google untuk autentikasi.",
      "SDK mendukung Function Calling, JSON terstruktur, dan bahasa Indonesia natural.",
      "Free tier membantu pengembangan tanpa biaya tambahan pada MVP.",
      "AI dapat membaca katalog dan stok aktual, bukan sekadar mencocokkan jawaban statis."],
     "Pengalaman pengguna menjadi konsultatif tanpa mengandalkan jawaban yang diprogram satu per satu.",
     "Implementasi: @google/genai dan AiModule."),
    ("E", "18", "Bagaimana AI dicegah mengarang produk, harga, atau stok?",
     "Menjelaskan bahwa Gemini hanya memilih tool, sedangkan data akhir berasal dari Prisma/MySQL.",
     ["Gemini diberi tiga tool: searchCatalogProducts, getProductStockSummary, dan getShippingZones.",
      "Tool mengeksekusi query Prisma ke database dan mengembalikan data aktual.",
      "Kartu produk pada widget dibangun dari collectedProducts, bukan teks bebas hasil model."],
     "Nama, harga, dan stok yang ditampilkan dapat ditelusuri ke database.",
     "Implementasi: AiService.stylistChat(), Prisma, dan AiStylistWidget.tsx."),
    ("E", "19", "Bagaimana AI Size Advisor memastikan ukuran tersedia?",
     "Menjelaskan pembatasan kandidat ukuran sebelum rekomendasi dan validasi kembali di server.",
     ["Backend membentuk matriks varian dengan ukuran dan stok.",
      "responseJsonSchema membatasi enum hanya pada sizePool milik produk.",
      "Server memvalidasi hasil Gemini agar tidak menerima ukuran atau warna di luar data produk.",
      "Tombol Terapkan Ukuran menyesuaikan warna jika warna awal habis."],
     "Rekomendasi AI tetap operasional: selalu mengarah ke kombinasi ukuran dan warna yang tersedia.",
     "Implementasi: AiService.recommendSize(), dan Size Advisor pada ProductDetailPage."),
    ("E", "20", "Bagaimana sistem menangani Gemini sibuk, API key kosong, atau spam?",
     "Menjelaskan lapisan ketahanan berjenjang agar pengguna tidak menerima error 500.",
     ["Rate limiter membatasi maksimal 20 permintaan per 60 detik per user/IP.",
      "Fallback model mencoba gemini-3.5-flash atau gemini-2.5-flash pada 503, 429, atau 404.",
      "Local fallback memberikan rekomendasi deterministik bila API key belum diisi."],
     "Fitur tetap memberikan respon aman, meskipun kapasitas cloud atau API key bermasalah.",
     "Implementasi: enforceRateLimit(), generateWithModelFallback(), dan buildFallbackStylistResponse."),
    ("F", "21", "Apa keterbatasan website saat ini dan yang harus diperbaiki?",
     "Menjelaskan kesiapan MVP dan prioritas sebelum rilis publik.",
     ["Pesanan WAITING_PAYMENT perlu cron auto-cancel agar reservasi stok tidak terjaga terlalu lama.",
      "CORS development perlu dibatasi ke domain produksi.",
      "Bukti transfer perlu dipindahkan dari folder publik atau diproteksi lewat object storage.",
      "Tambah unit/E2E test dan integrasi AI tambahan seperti copywriter atau bukti bayar Vision."],
     "Meningkatkan keamanan, operasional, dan kepercayaan customer saat skala produksi.",
     "Prioritas: integritas pesanan, batas jaringan, perlindungan bukti, lalu kualitas pengujian."),
    ("F", "22", "Mengapa backend memakai arsitektur Clean Layering?",
     "Menjelaskan pemisahan controller, service, guard, DTO, dan Prisma untuk perubahan yang lebih terkontrol.",
     ["Controller menerima HTTP dan memberi respons.",
      "Service mengelola aturan bisnis dan transaksi.",
      "DTO memvalidasi input, guard memverifikasi akses, dan Prisma menjadi lapisan database.",
      "Kesalahan pada satu fitur tidak langsung menyebar ke modul lain."],
     "Kode lebih mudah diuji, dipelihara, dan dikembangkan pada modul autentikasi, produk, pesanan, dan AI.",
     "Implementasi: src/modules, common, dan core/prisma."),
    ("F", "23", "Mengapa keranjang menyimpan item per varian, bukan hanya produk?",
     "Menjelaskan bahwa kombinasi ukuran dan warna memiliki stok serta SKU sendiri.",
     ["Satu produk dapat memiliki beberapa kombinasi ProductVariant.",
      "CartItem menyimpan variantId serta quantity, dan pasangan cart-varian bersifat unik.",
      "Saat checkout, sistem memeriksa stok setiap varian."],
     "User tidak membeli ukuran atau warna yang salah akibat identitas hanya memakai nama produk.",
     "Implementasi: Cart, CartItem, dan ProductVariant pada schema.prisma."),
    ("F", "24", "Bagaimana pencarian dan filter kategori bekerja?",
     "Menjelaskan alur katalog agar Guest dapat menemukan produk tanpa mendapatkan detail sensitif.",
     ["Frontend mengirim kata kunci atau kategori ke endpoint public.",
      "Backend memfilter hanya produk aktif dan mengembalikan ringkasan produk beserta varian.",
      "UI menampilkan kartu tanpa menyebarkan stok per varian."],
     "Pencarian membantu discovery produk sekaligus mempertahankan member-gated detail.",
     "Implementasi: ProductsController GET /products dan ProductGrid."),
    ("F", "25", "Mengapa alamat terhubung dengan zona pengiriman?",
     "Menjelaskan bagaimana pilihan alamat menentukan tarif dan validasi pengiriman.",
     ["Setiap Address menyimpan shippingZoneId.",
      "Alamat default dapat dipakai kembali tanpa menghitung ulang zona secara manual.",
      "Pada checkout, zona dari alamat dipakai untuk menghitung ongkir dan disimpan pada order."],
     "Mengurangi risiko salah tarif serta mempertahankan bukti zona pada pesanan yang selesai.",
     "Implementasi: Address, ShippingZone, dan alur checkout."),
    ("F", "26", "Apa manfaat Swagger OpenAPI pada proyek ini?",
     "Menjelaskan dokumentasi API yang dapat dipakai untuk demo dan pengujian endpoint.",
     ["Swagger menampilkan route, DTO, parameter, dan respons HTTP.",
      "Pengembang dapat menguji endpoint tanpa membangun frontend terlebih dahulu.",
      "Perubahan endpoint dapat didokumentasikan sebagai kontrak integrasi."],
     "Mempercepat verifikasi backend dan mengurangi kesalahpahaman antara frontend dan API.",
     "Akses: http://localhost:5000/api/docs."),
    ("F", "27", "Mengapa penghapusan produk memakai soft-delete?",
     "Menjelaskan bahwa produk lama tetap aman meski dihapus dari katalog aktif.",
     ["delete() mengubah isActive menjadi false bila produk memiliki riwayat pesanan.",
      "Produk tidak langsung hilang dari referensi transaksi lama.",
      "Produk yang belum pernah dibeli dapat dihapus permanen sesuai aturan implementasi."],
     "Katalog bersih tanpa merusak riwayat laporan atau nota transaksi.",
     "Implementasi: ProductsService.delete() dan isActive pada Product."),
    ("F", "28", "Bagaimana aplikasi menjaga pengalaman responsif di perangkat berbeda?",
     "Menjelaskan adaptasi tampilan React dengan komponen dan layout yang konsisten.",
     ["Tailwind CSS menyediakan utility untuk tata letak, ukuran, dan breakpoint.",
      "Komponen umum seperti Button, InputField, Modal, dan Badge dipakai berulang.",
      "Layout Customer dan Admin memisahkan kebutuhan navigasi publik serta operasional."],
     "Pengalaman konsisten pada desktop dan perangkat lebih kecil sekaligus mempercepat pengembangan UI.",
     "Implementasi: frontend/src, Tailwind, layouts, dan components."),
    ("F", "29", "Bagaimana error API ditangani agar sesi tidak rusak?",
     "Menjelaskan pembacaan status HTTP, transformasi respons, dan perlindungan sesi frontend.",
     ["Global filter/interceptor menyatukan bentuk respon dan status error.",
      "Axios interceptor membersihkan token lokal pada HTTP 401.",
      "Frontend menampilkan loading, notifikasi, atau redirect sesuai jenis kegagalan."],
     "User tidak dibiarkan berada pada status login palsu dan kegagalan dapat ditangani teratur.",
     "Implementasi: common filter/interceptor backend dan services/api.ts."),
    ("F", "30", "Mengapa pemisahan role Customer dan Admin penting bagi bisnis?",
     "Menjelaskan bahwa kedua role menjalankan tujuan operasional yang berbeda.",
     ["Customer dapat memilih produk, membayar, melihat pesanan, dan mengelola alamat.",
      "Admin mengelola stok, memverifikasi bukti, mengubah status, dan melihat laporan.",
      "Role disimpan sebagai enum dan dipaksakan pada proses login serta guard backend."],
     "Mencegah campur tanggung jawab dan membatasi dampak kesalahan atau penyalahgunaan akun.",
     "Implementasi: enum Role, AuthService, RolesGuard, dan AdminRoute."),
]


def font_setup():
    regular = Path("C:/Windows/Fonts/arial.ttf")
    bold = Path("C:/Windows/Fonts/arialbd.ttf")
    if regular.exists() and bold.exists():
        pdfmetrics.registerFont(TTFont("Arial", str(regular)))
        pdfmetrics.registerFont(TTFont("Arial-Bold", str(bold)))
        return "Arial", "Arial-Bold"
    return "Helvetica", "Helvetica-Bold"


font_regular, font_bold = font_setup()
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="CoverTitle", parent=styles["Title"], fontName=font_bold,
                         fontSize=30, leading=36, alignment=TA_CENTER, textColor=colors.HexColor("#111827"),
                         spaceAfter=12))
styles.add(ParagraphStyle(name="CoverSub", parent=styles["Normal"], fontName=font_regular,
                         fontSize=12, leading=18, alignment=TA_CENTER,
                         textColor=colors.HexColor("#4B5563"), spaceAfter=6))
styles.add(ParagraphStyle(name="Category", parent=styles["Heading1"], fontName=font_bold,
                         fontSize=18, leading=22, textColor=colors.HexColor("#111827"),
                         spaceBefore=4, spaceAfter=12))
styles.add(ParagraphStyle(name="Question", parent=styles["Heading2"], fontName=font_bold,
                         fontSize=12, leading=16, textColor=colors.HexColor("#111827"),
                         spaceBefore=4, spaceAfter=7))
styles.add(ParagraphStyle(name="Body", parent=styles["Normal"], fontName=font_regular,
                         fontSize=9.2, leading=13.2, textColor=colors.HexColor("#1F2937")))
styles.add(ParagraphStyle(name="Small", parent=styles["Normal"], fontName=font_regular,
                         fontSize=8.5, leading=11.5, textColor=colors.HexColor("#374151")))
styles.add(ParagraphStyle(name="Label", parent=styles["Normal"], fontName=font_bold,
                         fontSize=9.2, leading=13.2, textColor=colors.HexColor("#1D4ED8")))


def p(text, style="Body"):
    return Paragraph(text, styles[style])


def bullet_list(items):
    return [
        Paragraph(f"• {item}", styles["Body"])
        for item in items
    ]


def category_header(code, title):
    table = Table([[p(f"Kategori {code}", "Label"), p(title, "Category")]],
                  colWidths=[30 * mm, 145 * mm])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, 0), colors.HexColor("#DBEAFE")),
        ("BACKGROUND", (1, 0), (1, 0), colors.HexColor("#F8FAFC")),
        ("BOX", (0, 0), (-1, -1), 0.6, colors.HexColor("#94A3B8")),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ]))
    return table


def header_footer(canvas, doc):
    canvas.saveState()
    width, height = A4
    canvas.setStrokeColor(colors.HexColor("#CBD5E1"))
    canvas.line(18 * mm, 14 * mm, width - 18 * mm, 14 * mm)
    canvas.setFont(font_regular, 8)
    canvas.setFillColor(colors.HexColor("#64748B"))
    canvas.drawString(18 * mm, 9 * mm, "FORME — Bank Q&A Presentasi (versi detail)")
    canvas.drawRightString(width - 18 * mm, 9 * mm, f"Halaman {doc.page}")
    canvas.restoreState()


def build():
    doc = SimpleDocTemplate(
        str(OUTPUT),
        pagesize=A4,
        rightMargin=18 * mm,
        leftMargin=18 * mm,
        topMargin=16 * mm,
        bottomMargin=18 * mm,
        title="FORME — Bank Pertanyaan dan Jawaban Presentasi",
        author="Tim FORME",
    )

    story = []
    story.append(Spacer(1, 28 * mm))
    story.append(p("BANK PERTANYAAN & JAWABAN", "CoverTitle"))
    story.append(p("PRESENTASI WEBSITE E-COMMERCE FORME", "CoverTitle"))
    story.append(Spacer(1, 8 * mm))
    story.append(p("Versi Detail — Mengapa, Cara Kerja, dan Dampak", "CoverSub"))
    story.append(p("30 skenario untuk presentasi dosen dan audiens", "CoverSub"))
    story.append(Spacer(1, 18 * mm))

    summary = Table([
        [p("21 pertanyaan inti", "Label"), p("9 pertanyaan penguatan", "Label"), p("Referensi teknis project", "Label")],
        [p("Bisnis, keamanan, data, UX, dan Gemini", "Small"),
         p("Arsitektur, keranjang, katalog, API, dan role", "Small"),
         p("NestJS, React, Prisma, MySQL, dan Google Gemini", "Small")],
    ], colWidths=[58 * mm, 58 * mm, 58 * mm])
    summary.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
        ("BOX", (0, 0), (-1, -1), 0.6, colors.HexColor("#CBD5E1")),
        ("INNERGRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#E2E8F0")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    story.append(summary)
    story.append(PageBreak())

    current_category = None
    for code, number, question, why, steps, impact, technical in questions:
        if code != current_category:
            if current_category is not None:
                story.append(Spacer(1, 5 * mm))
            title = dict(categories)[code]
            story.append(category_header(code, title))
            current_category = code

        blocks = []
        blocks.append(p(f"Q{number}. {question}", "Question"))

        why_table = Table([
            [p("MENGAPA", "Label"), p(why, "Body")]
        ], colWidths=[28 * mm, 147 * mm])
        why_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (0, 0), colors.HexColor("#EFF6FF")),
            ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#BFDBFE")),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 7),
            ("RIGHTPADDING", (0, 0), (-1, -1), 7),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]))
        blocks.append(why_table)
        blocks.append(Spacer(1, 3 * mm))
        blocks.append(p("CARA KERJA & PENJELASAN DETAIL", "Label"))
        for item in bullet_list(steps):
            blocks.append(item)
        blocks.append(Spacer(1, 2 * mm))

        detail_table = Table([
            [p("Dampak / manfaat", "Label"), p(impact, "Body")],
            [p("Bukti teknis", "Label"), p(technical, "Small")],
        ], colWidths=[32 * mm, 143 * mm])
        detail_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (0, 0), colors.HexColor("#F8FAFC")),
            ("BACKGROUND", (0, 1), (0, 1), colors.HexColor("#F8FAFC")),
            ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
            ("INNERGRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#E2E8F0")),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 7),
            ("RIGHTPADDING", (0, 0), (-1, -1), 7),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]))
        blocks.append(detail_table)
        blocks.append(Spacer(1, 7 * mm))
        story.append(KeepTogether(blocks))

    doc.build(story, onFirstPage=header_footer, onLaterPages=header_footer)
    print(OUTPUT)


if __name__ == "__main__":
    build()
