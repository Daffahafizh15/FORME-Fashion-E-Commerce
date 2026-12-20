import {
  Injectable,
  Logger,
  NotFoundException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI, FunctionDeclaration } from '@google/genai';
import { PrismaService } from '../../core/prisma/prisma.service';
import { FitPreference, SizeAdvisorDto, StylistChatDto } from './dto/ai.dto';

export interface AiRecommendedProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  basePrice: number;
  primaryImage: string | null;
  availableSizes: string[];
  availableColors: string[];
  inStock: boolean;
}

const SIZE_ORDER = ['S', 'M', 'L', 'XL', 'XXL'];

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly rateLimitMap = new Map<string, number[]>();
  private readonly rateLimitWindowMs = 60_000;
  private readonly rateLimitMaxRequests = 20;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private getApiKey(): string | null {
    const raw = this.configService.get<string>('GEMINI_API_KEY')?.trim();
    if (!raw || raw === 'your-gemini-api-key') {
      return null;
    }
    return raw;
  }

  private getModelName(): string {
    return this.configService.get<string>('GEMINI_MODEL')?.trim() || 'gemini-3.8-flash';
  }

  private getClient(): GoogleGenAI | null {
    const apiKey = this.getApiKey();
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
  }

  private async generateWithModelFallback(
    client: GoogleGenAI,
    contents: any,
    config: Record<string, any>,
  ) {
    const candidates = Array.from(
      new Set<string>([this.getModelName(), 'gemini-3.5-flash', 'gemini-2.5-flash']),
    );
    let lastError: any;

    for (const candidateModel of candidates) {
      try {
        const response = await client.models.generateContent({
          model: candidateModel,
          contents,
          config,
        });
        return { response, modelUsed: candidateModel };
      } catch (err: any) {
        lastError = err;
        const msg = String(err?.message || err);
        const isRetryableModelIssue =
          /503|429|404|UNAVAILABLE|RESOURCE_EXHAUSTED|NOT_FOUND/i.test(msg);
        if (!isRetryableModelIssue) {
          throw err;
        }
        this.logger.warn(`Model ${candidateModel} tidak tersedia (${msg}), mencoba model cadangan...`);
      }
    }

    throw lastError;
  }

  enforceRateLimit(key: string): void {
    const now = Date.now();
    const recent = (this.rateLimitMap.get(key) || []).filter(
      (ts) => now - ts < this.rateLimitWindowMs,
    );

    if (recent.length >= this.rateLimitMaxRequests) {
      throw new HttpException(
        'Terlalu banyak permintaan ke asisten AI. Silakan tunggu sebentar dan coba lagi.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    recent.push(now);
    this.rateLimitMap.set(key, recent);
  }

  private formatProductSummary(product: any): AiRecommendedProduct {
    const primaryImage =
      product.images?.find((img: any) => img.isPrimary)?.imageUrl ||
      product.images?.[0]?.imageUrl ||
      null;
    const activeVariants = (product.variants || []).filter((v: any) => v.isActive !== false);
    const availableSizes = Array.from(
      new Set<string>(
        activeVariants.filter((v: any) => v.stock > 0).map((v: any) => String(v.size)),
      ),
    );
    const availableColors = Array.from(
      new Set<string>(
        activeVariants.filter((v: any) => v.stock > 0).map((v: any) => String(v.color)),
      ),
    );
    const totalStock = activeVariants.reduce((sum: number, v: any) => sum + Number(v.stock || 0), 0);

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      category: product.category?.name || 'FORME',
      basePrice: Number(product.basePrice),
      primaryImage,
      availableSizes,
      availableColors,
      inStock: totalStock > 0,
    };
  }

  private async searchCatalogProducts(args: {
    query?: string;
    categorySlug?: string;
    maxPrice?: number;
    size?: string;
    color?: string;
    inStockOnly?: boolean;
    limit?: number;
  }): Promise<AiRecommendedProduct[]> {
    const limit = Math.min(Math.max(Number(args.limit) || 6, 1), 10);
    const where: any = { isActive: true };

    if (args.categorySlug?.trim()) {
      const cat = args.categorySlug.trim().toLowerCase();
      where.category = {
        OR: [{ slug: cat }, { name: { contains: args.categorySlug.trim() } }],
      };
    }

    if (args.maxPrice && Number(args.maxPrice) > 0) {
      where.basePrice = { lte: Number(args.maxPrice) };
    }

    if (args.query?.trim()) {
      const q = args.query.trim();
      where.OR = [
        { name: { contains: q } },
        { description: { contains: q } },
      ];
    }

    const variantFilter: any = { isActive: true };
    if (args.size?.trim()) {
      variantFilter.size = args.size.trim().toUpperCase();
    }
    if (args.color?.trim()) {
      variantFilter.color = { contains: args.color.trim() };
    }
    if (args.inStockOnly !== false) {
      variantFilter.stock = { gt: 0 };
    }

    if (args.size?.trim() || args.color?.trim() || args.inStockOnly === true) {
      where.variants = { some: variantFilter };
    }

    const products = await this.prisma.product.findMany({
      where,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
        variants: {
          where: { isActive: true },
          select: { size: true, color: true, price: true, stock: true, isActive: true },
        },
      },
    });

    return products.map((p) => this.formatProductSummary(p));
  }

  private async getProductStockSummary(slug: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
        isActive: true,
      },
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
        variants: {
          where: { isActive: true },
          orderBy: [{ color: 'asc' }, { size: 'asc' }],
        },
      },
    });

    if (!product) {
      return { found: false, message: 'Produk tidak ditemukan.' };
    }

    const summary = this.formatProductSummary(product);
    return {
      found: true,
      product: summary,
      description: product.description,
      variants: product.variants.map((v) => ({
        size: v.size,
        color: v.color,
        price: Number(v.price),
        stock: v.stock,
      })),
    };
  }

  private async getShippingZones() {
    const zones = await this.prisma.shippingZone.findMany({
      where: { isActive: true },
      orderBy: { rate: 'asc' },
      select: { name: true, description: true, rate: true },
    });

    return zones.map((z) => ({
      name: z.name,
      description: z.description,
      rate: Number(z.rate),
    }));
  }

  private getStylistToolDeclarations(): FunctionDeclaration[] {
    return [
      {
        name: 'searchCatalogProducts',
        description:
          'Mencari produk aktif di katalog FORME berdasarkan kata kunci, kategori (streetwear, casual, formal), harga maksimal IDR, ukuran, atau warna.',
        parametersJsonSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Kata kunci nama atau deskripsi produk, mis. hoodie, shirt, chino, blazer, tee',
            },
            categorySlug: {
              type: 'string',
              enum: ['streetwear', 'casual', 'formal'],
              description: 'Slug kategori produk FORME',
            },
            maxPrice: {
              type: 'number',
              description: 'Batas harga maksimal dalam Rupiah (IDR), mis. 500000',
            },
            size: {
              type: 'string',
              enum: ['S', 'M', 'L', 'XL', 'XXL'],
              description: 'Ukuran pakaian yang dicari',
            },
            color: {
              type: 'string',
              description: 'Warna pakaian, mis. Black, White, Charcoal, Olive, Navy',
            },
            inStockOnly: {
              type: 'boolean',
              description: 'Jika true hanya tampilkan produk yang stoknya masih tersedia',
            },
          },
        },
      },
      {
        name: 'getProductStockSummary',
        description:
          'Mengambil detail deskripsi dan stok per varian (warna & ukuran) untuk produk tertentu berdasarkan slug.',
        parametersJsonSchema: {
          type: 'object',
          properties: {
            slug: {
              type: 'string',
              description: 'Slug produk, mis. forme-boxy-hoodie',
            },
          },
          required: ['slug'],
        },
      },
      {
        name: 'getShippingZones',
        description:
          'Mengambil daftar zona pengiriman aktif dan tarif ongkos kirim flat FORME di seluruh Indonesia.',
        parametersJsonSchema: {
          type: 'object',
          properties: {},
        },
      },
    ];
  }

  async stylistChat(dto: StylistChatDto, isAuthenticated: boolean) {
    const client = this.getClient();
    const modelName = this.getModelName();

    let currentProductContextText = '';
    if (dto.currentProductSlug) {
      const currentProduct = await this.getProductStockSummary(dto.currentProductSlug);
      if (currentProduct.found && currentProduct.product) {
        currentProductContextText = `\nKonteks produk yang sedang dilihat user saat ini: "${currentProduct.product.name}" (slug: ${currentProduct.product.slug}, kategori: ${currentProduct.product.category}, harga mulai Rp ${currentProduct.product.basePrice.toLocaleString('id-ID')}).`;
      }
    }

    if (!client) {
      return this.buildFallbackStylistResponse(dto.message, isAuthenticated, false);
    }

    try {
      const systemInstruction = [
        'Kamu adalah FORME AI Fashion Stylist untuk brand fashion modern-minimalist Indonesia bernama FORME ("Define Your Own Style").',
        'Jawab dalam Bahasa Indonesia yang ramah, ringkas, modern, dan terstruktur (hindari paragraf terlalu panjang).',
        'Kategori produk FORME meliputi: Streetwear, Casual, dan Formal, dengan ukuran S, M, L, XL, XXL.',
        'ATURAN KETAT:',
        '1. Selalu gunakan tool `searchCatalogProducts` atau `getProductStockSummary` sebelum merekomendasikan produk atau menyebutkan harga/stok. DILARANG mengarang nama produk, harga, warna, ukuran, atau stok.',
        '2. Jika ditanya tentang ongkos kirim atau pengiriman, panggil tool `getShippingZones`.',
        '3. Pembayaran resmi FORME hanya melalui Transfer Bank BCA manual dan QRIS (verifikasi oleh admin).',
        isAuthenticated
          ? '4. User saat ini SUDAH LOGIN sebagai pelanggan/pengguna terotentikasi, sehingga mereka dapat langsung membuka kartu produk untuk memilih varian dan checkout.'
          : '4. User saat ini adalah GUEST (belum login). Jelaskan dengan sopan bila relevan bahwa untuk membuka detail lengkap varian, stok, atau checkout, mereka akan diarahkan untuk login dengan Google terlebih dahulu.',
        '5. Jangan menyebutkan JSON mentah atau nama tool internal kepada user.',
        currentProductContextText,
      ]
        .filter(Boolean)
        .join('\n');

      const historyContents = (dto.history || []).slice(-10).map((item) => ({
        role: item.role,
        parts: [{ text: item.text }],
      }));

      const contents: any[] = [
        ...historyContents,
        { role: 'user', parts: [{ text: dto.message }] },
      ];

      const collectedProducts = new Map<string, AiRecommendedProduct>();
      let finalReply = '';
      let usedModelName = modelName;

      for (let round = 0; round < 4; round++) {
        const { response, modelUsed } = await this.generateWithModelFallback(client, contents, {
          systemInstruction,
          temperature: 0.4,
          tools: [{ functionDeclarations: this.getStylistToolDeclarations() }],
        });
        usedModelName = modelUsed;

        const functionCalls = response.functionCalls;
        if (!functionCalls || functionCalls.length === 0) {
          finalReply = response.text?.trim() || '';
          break;
        }

        const modelCandidateContent = response.candidates?.[0]?.content || {
          role: 'model',
          parts: functionCalls.map((fc) => ({ functionCall: fc })),
        };
        contents.push(modelCandidateContent);

        const functionResponseParts: any[] = [];
        for (const call of functionCalls) {
          let result: any;
          if (call.name === 'searchCatalogProducts') {
            const products = await this.searchCatalogProducts((call.args as any) || {});
            for (const p of products) {
              if (!collectedProducts.has(p.id) && collectedProducts.size < 4) {
                collectedProducts.set(p.id, p);
              }
            }
            result = { count: products.length, products };
          } else if (call.name === 'getProductStockSummary') {
            const slug = String((call.args as any)?.slug || '');
            const detail = await this.getProductStockSummary(slug);
            if (detail.found && detail.product && !collectedProducts.has(detail.product.id)) {
              if (collectedProducts.size < 4) {
                collectedProducts.set(detail.product.id, detail.product);
              }
            }
            result = detail;
          } else if (call.name === 'getShippingZones') {
            result = { zones: await this.getShippingZones() };
          } else {
            result = { error: `Tool ${call.name} tidak dikenal.` };
          }

          functionResponseParts.push({
            functionResponse: {
              name: call.name,
              response: { output: result },
            },
          });
        }

        contents.push({
          role: 'user',
          parts: functionResponseParts,
        });
      }

      if (!finalReply) {
        finalReply =
          'Berikut pilihan produk FORME yang sesuai dengan kebutuhan gaya Anda. Klik salah satu produk di bawah untuk melihat detailnya.';
      }

      return {
        message: 'Respon AI Stylist berhasil dibuat',
        data: {
          reply: finalReply,
          recommendedProducts: Array.from(collectedProducts.values()),
          aiConfigured: true,
          model: usedModelName,
        },
      };
    } catch (error: any) {
      this.logger.warn(`Gemini API gagal dipanggil, menggunakan fallback katalog: ${error?.message || error}`);
      return this.buildFallbackStylistResponse(dto.message, isAuthenticated, true);
    }
  }

  private async buildFallbackStylistResponse(
    message: string,
    isAuthenticated: boolean,
    hadApiError: boolean,
  ) {
    const lower = message.toLowerCase();

    if (/ongkir|kirim|ekspedisi|zona|pengiriman/.test(lower)) {
      const zones = await this.getShippingZones();
      const zoneLines = zones
        .map((z) => `- **${z.name}**: Rp ${z.rate.toLocaleString('id-ID')} (${z.description || 'Tarif flat'})`)
        .join('\n');

      const note = hadApiError
        ? 'Koneksi ke Gemini AI sedang bermasalah, jadi saya menampilkan data ongkir langsung dari sistem.'
        : 'Catatan: `GEMINI_API_KEY` belum diisi di `backend/.env`, sehingga asisten berjalan dalam mode pencarian katalog & info langsung.';

      return {
        message: 'Informasi pengiriman berhasil dimuat',
        data: {
          reply: `Berikut tarif flat zona pengiriman resmi FORME:\n${zoneLines}\n\n${note}`,
          recommendedProducts: [],
          aiConfigured: false,
          model: null,
        },
      };
    }

    let categorySlug: string | undefined;
    if (/streetwear|hoodie|boxy|oversized|acid/.test(lower)) categorySlug = 'streetwear';
    else if (/casual|linen|chino|supima/.test(lower)) categorySlug = 'casual';
    else if (/formal|blazer|oxford|trousers|kantor|kerja/.test(lower)) categorySlug = 'formal';

    let maxPrice: number | undefined;
    const priceMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(rb|ribu|k|jt|juta)/i);
    if (priceMatch) {
      const num = parseFloat(priceMatch[1].replace(',', '.'));
      const unit = priceMatch[2].toLowerCase();
      maxPrice = unit.startsWith('j') ? Math.round(num * 1_000_000) : Math.round(num * 1_000);
    }

    const colorMap: Record<string, string> = {
      hitam: 'Black',
      black: 'Black',
      putih: 'White',
      white: 'White',
      abu: 'Charcoal',
      charcoal: 'Charcoal',
      navy: 'Navy',
      olive: 'Olive',
      beige: 'Beige',
      cream: 'Cream',
    };
    let color: string | undefined;
    for (const [kw, val] of Object.entries(colorMap)) {
      if (lower.includes(kw)) {
        color = val;
        break;
      }
    }

    const keywordCandidates = ['hoodie', 'tee', 't-shirt', 'kaos', 'kemeja', 'shirt', 'chino', 'blazer', 'trousers', 'celana', 'linen', 'oxford'];
    let query = keywordCandidates.find((kw) => lower.includes(kw));
    if (query === 'kaos') query = 'Tee';
    if (query === 'kemeja') query = 'Shirt';
    if (query === 'celana') query = 'Chino';

    let products = await this.searchCatalogProducts({
      query,
      categorySlug,
      maxPrice,
      color,
      inStockOnly: true,
      limit: 4,
    });

    if (products.length === 0) {
      products = await this.searchCatalogProducts({ categorySlug, inStockOnly: true, limit: 4 });
    }

    const guestNotice = isAuthenticated
      ? ''
      : ' Karena Anda masih sebagai Guest, klik kartu produk akan mengarahkan ke halaman Login terlebih dahulu untuk melihat detail stok & varian.';

    const fallbackFooter = hadApiError
      ? '\n\n*(Mode fallback aktif karena koneksi Gemini AI sedang tidak tersedia.)*'
      : '\n\n*(Mode pencarian katalog aktif — isi `GEMINI_API_KEY` di `backend/.env` untuk mengaktifkan percakapan AI Gemini penuh.)*';

    const reply =
      products.length > 0
        ? `Berikut ${products.length} rekomendasi produk FORME yang tersedia saat ini.${guestNotice}${fallbackFooter}`
        : `Maaf, belum ada produk yang persis cocok dengan filter tersebut. Silakan jelajahi halaman Katalog untuk melihat semua koleksi FORME.${fallbackFooter}`;

    return {
      message: 'Rekomendasi katalog dimuat (mode fallback)',
      data: {
        reply,
        recommendedProducts: products,
        aiConfigured: false,
        model: null,
      },
    };
  }

  private computeDeterministicSize(
    heightCm: number,
    weightKg: number,
    fitPreference: FitPreference,
    productText: string,
    availableSizes: string[],
  ): { recommendedSize: string; alternativeSize: string | null; baseReason: string } {
    const sortedAvailable = SIZE_ORDER.filter((s) => availableSizes.includes(s));
    const pool = sortedAvailable.length > 0 ? sortedAvailable : availableSizes;

    // Composite frame score combining weight and height
    let index = 1; // default M
    if (weightKg < 56 && heightCm < 168) index = 0; // S
    else if (weightKg < 68 && heightCm < 176) index = 1; // M
    else if (weightKg < 80 && heightCm < 183) index = 2; // L
    else if (weightKg < 94 && heightCm < 190) index = 3; // XL
    else index = 4; // XXL

    const lower = productText.toLowerCase();
    const isAlreadyBoxyOrOversized = /oversized|boxy|relaxed/.test(lower);
    const isTailoredOrSlim = /tailored|tapered|slim/.test(lower);

    if (fitPreference === FitPreference.SLIM && isAlreadyBoxyOrOversized && index > 0) {
      index -= 1;
    } else if (fitPreference === FitPreference.OVERSIZED && !isAlreadyBoxyOrOversized && index < 4) {
      index += 1;
    } else if (fitPreference === FitPreference.REGULAR && isTailoredOrSlim && weightKg >= 75 && index < 4) {
      index += 1;
    }

    const targetSize = SIZE_ORDER[Math.min(Math.max(index, 0), SIZE_ORDER.length - 1)];

    let recommendedSize = targetSize;
    if (pool.length > 0 && !pool.includes(targetSize)) {
      const targetOrder = SIZE_ORDER.indexOf(targetSize);
      recommendedSize = pool.reduce((closest, candidate) => {
        const cDiff = Math.abs(SIZE_ORDER.indexOf(candidate) - targetOrder);
        const bestDiff = Math.abs(SIZE_ORDER.indexOf(closest) - targetOrder);
        return cDiff < bestDiff ? candidate : closest;
      }, pool[0]);
    }

    const recIdx = SIZE_ORDER.indexOf(recommendedSize);
    const altCandidate =
      pool.find((s) => s !== recommendedSize && Math.abs(SIZE_ORDER.indexOf(s) - recIdx) === 1) ||
      null;

    const cutHint = isAlreadyBoxyOrOversized
      ? 'Potongan produk ini cenderung rileks/boxy.'
      : isTailoredOrSlim
        ? 'Potongan produk ini berstruktur lebih rapi/tailored.'
        : 'Potongan produk ini menggunakan standar regular fit FORME.';

    return {
      recommendedSize,
      alternativeSize: altCandidate,
      baseReason: `Dengan tinggi ${heightCm} cm, berat ${weightKg} kg, dan preferensi ${fitPreference.toLowerCase()} fit, ukuran ${recommendedSize} paling seimbang untuk proporsi tubuh Anda. ${cutHint}`,
    };
  }

  async recommendSize(dto: SizeAdvisorDto) {
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ slug: dto.productSlug }, { id: dto.productSlug }],
        isActive: true,
      },
      include: {
        category: { select: { name: true } },
        variants: {
          where: { isActive: true },
          orderBy: [{ size: 'asc' }, { color: 'asc' }],
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Produk tidak ditemukan');
    }

    const fitPreference = dto.fitPreference || FitPreference.REGULAR;
    const inStockVariants = product.variants.filter((v) => v.stock > 0);
    const inStockSizes = Array.from(new Set<string>(inStockVariants.map((v) => v.size)));
    const allSizes = Array.from(new Set<string>(product.variants.map((v) => v.size)));
    const sizePool = inStockSizes.length > 0 ? inStockSizes : allSizes;

    const fallback = this.computeDeterministicSize(
      dto.heightCm,
      dto.weightKg,
      fitPreference,
      `${product.name} ${product.description}`,
      sizePool,
    );

    const colorsForSize = (size: string): string[] =>
      Array.from(
        new Set<string>(
          inStockVariants.filter((v) => v.size === size).map((v) => v.color),
        ),
      );

    const client = this.getClient();
    const modelName = this.getModelName();

    if (!client) {
      return {
        message: 'Rekomendasi ukuran berhasil dihitung (mode standar)',
        data: {
          recommendedSize: fallback.recommendedSize,
          alternativeSize: fallback.alternativeSize,
          inStock: inStockSizes.includes(fallback.recommendedSize),
          availableColors: colorsForSize(fallback.recommendedSize),
          reasoning: `${fallback.baseReason} (Isi GEMINI_API_KEY di backend/.env untuk analisis ukuran personal berbasis Gemini AI.)`,
          aiConfigured: false,
          model: null,
        },
      };
    }

    try {
      const stockMatrixText = product.variants
        .map((v) => `${v.size} (${v.color}): stok ${v.stock}`)
        .join(', ');

      const prompt = [
        `Analisis ukuran terbaik untuk produk FORME berikut.`,
        `Produk: ${product.name} (Kategori: ${product.category.name})`,
        `Deskripsi: ${product.description}`,
        `Stok varian aktif: ${stockMatrixText}`,
        `Ukuran yang sedang tersedia (stok > 0): ${inStockSizes.join(', ') || 'Habis semua'}`,
        `Data pelanggan: Tinggi ${dto.heightCm} cm, Berat ${dto.weightKg} kg, Preferensi Fit: ${fitPreference}${dto.notes ? `, Catatan: ${dto.notes}` : ''}.`,
        `Pilih recommendedSize HANYA dari daftar ukuran produk: [${sizePool.join(', ')}], utamakan yang stok > 0.`,
        `Berikan reasoning singkat dan jelas dalam Bahasa Indonesia (maksimal 2-3 kalimat).`,
      ].join('\n');

      const { response, modelUsed } = await this.generateWithModelFallback(client, prompt, {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseJsonSchema: {
          type: 'object',
          properties: {
            recommendedSize: {
              type: 'string',
              enum: sizePool.length > 0 ? sizePool : SIZE_ORDER,
            },
            alternativeSize: {
              type: 'string',
              nullable: true,
            },
            reasoning: {
              type: 'string',
            },
          },
          required: ['recommendedSize', 'reasoning'],
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      const recommendedSize = sizePool.includes(parsed.recommendedSize)
        ? parsed.recommendedSize
        : fallback.recommendedSize;
      const alternativeSize =
        parsed.alternativeSize &&
        sizePool.includes(parsed.alternativeSize) &&
        parsed.alternativeSize !== recommendedSize
          ? parsed.alternativeSize
          : fallback.alternativeSize;

      return {
        message: 'Rekomendasi ukuran AI berhasil dibuat',
        data: {
          recommendedSize,
          alternativeSize,
          inStock: inStockSizes.includes(recommendedSize),
          availableColors: colorsForSize(recommendedSize),
          reasoning: parsed.reasoning || fallback.baseReason,
          aiConfigured: true,
          model: modelUsed,
        },
      };
    } catch (error: any) {
      this.logger.warn(`Gemini Size Advisor fallback: ${error?.message || error}`);
      return {
        message: 'Rekomendasi ukuran berhasil dihitung (fallback)',
        data: {
          recommendedSize: fallback.recommendedSize,
          alternativeSize: fallback.alternativeSize,
          inStock: inStockSizes.includes(fallback.recommendedSize),
          availableColors: colorsForSize(fallback.recommendedSize),
          reasoning: fallback.baseReason,
          aiConfigured: false,
          model: null,
        },
      };
    }
  }
}
