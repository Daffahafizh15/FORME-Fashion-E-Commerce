"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new client_1.PrismaClient();
const catalogOnly = process.argv.includes('--catalog-only');
async function main() {
    console.log(catalogOnly
        ? '🌱 Adding missing FORME catalog products...'
        : '🌱 Starting FORME database seeding...');
    if (!catalogOnly) {
        await prisma.payment.deleteMany();
        await prisma.orderItem.deleteMany();
        await prisma.order.deleteMany();
        await prisma.cartItem.deleteMany();
        await prisma.cart.deleteMany();
        await prisma.productImage.deleteMany();
        await prisma.productVariant.deleteMany();
        await prisma.product.deleteMany();
        await prisma.category.deleteMany();
        await prisma.address.deleteMany();
        await prisma.shippingZone.deleteMany();
        await prisma.user.deleteMany();
        console.log('🧹 Cleaned existing database records.');
    }
    if (!catalogOnly) {
        const passwordSalt = 10;
        const adminPasswordHash = await bcrypt.hash('AdminFORME2026!', passwordSalt);
        const adminUser = await prisma.user.create({
            data: {
                fullName: 'FORME Store Administrator',
                email: 'admin@forme.com',
                passwordHash: adminPasswordHash,
                phone: '081299990001',
                role: client_1.Role.ADMIN,
            },
        });
        console.log(`👤 Administrator seeded: ${adminUser.email}`);
        await prisma.shippingZone.create({
            data: {
                name: 'Zona 1 - Jabodetabek',
                description: 'Pengiriman area Jakarta, Bogor, Depok, Tangerang, Bekasi (1-2 hari kerja)',
                rate: 15000,
                isActive: true,
            },
        });
        await prisma.shippingZone.create({
            data: {
                name: 'Zona 2 - Jawa & Bali',
                description: 'Pengiriman area Pulau Jawa (luar Jabodetabek) dan Bali (2-3 hari kerja)',
                rate: 25000,
                isActive: true,
            },
        });
        await prisma.shippingZone.create({
            data: {
                name: 'Zona 3 - Luar Jawa',
                description: 'Pengiriman seluruh wilayah Sumatera, Kalimantan, Sulawesi, Papua (3-5 hari kerja)',
                rate: 45000,
                isActive: true,
            },
        });
        console.log('🚚 3 Shipping Zones seeded (Jabodetabek, Jawa & Bali, Luar Jawa).');
    }
    const categoryStreetwear = await prisma.category.upsert({
        where: { slug: 'streetwear' },
        create: {
            name: 'Streetwear',
            slug: 'streetwear',
            description: 'Urban aesthetics, boxy fits, and statement garments designed for daily movement.',
            isActive: true,
        },
        update: {},
    });
    const categoryCasual = await prisma.category.upsert({
        where: { slug: 'casual' },
        create: {
            name: 'Casual',
            slug: 'casual',
            description: 'Effortless minimalism with premium breathable fabrics for relaxed living.',
            isActive: true,
        },
        update: {},
    });
    const categoryFormal = await prisma.category.upsert({
        where: { slug: 'formal' },
        create: {
            name: 'Formal',
            slug: 'formal',
            description: 'Tailored silhouettes, clean cuts, and structured garments for elevated occasions.',
            isActive: true,
        },
        update: {},
    });
    console.log('🏷️ 3 Categories seeded: Streetwear, Casual, Formal.');
    if (!catalogOnly ||
        !(await prisma.product.findUnique({ where: { slug: 'heavyweight-oversized-t-shirt' } }))) {
        await prisma.product.create({
            data: {
                categoryId: categoryStreetwear.id,
                name: 'Heavyweight Oversized T-Shirt',
                slug: 'heavyweight-oversized-t-shirt',
                description: 'Crafted from 280 GSM premium combed cotton with a dropped shoulder silhouette. Features a ribbed collar that retains shape wash after wash. The quintessential streetwear staple by FORME.',
                basePrice: 189000,
                isActive: true,
                images: {
                    create: [
                        {
                            imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1000&auto=format&fit=crop',
                            isPrimary: true,
                            sortOrder: 1,
                        },
                        {
                            imageUrl: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1000&auto=format&fit=crop',
                            isPrimary: false,
                            sortOrder: 2,
                        },
                    ],
                },
                variants: {
                    create: [
                        { sku: 'STR-OVR-BLK-S', size: 'S', color: 'Vintage Black', price: 189000, stock: 25 },
                        { sku: 'STR-OVR-BLK-M', size: 'M', color: 'Vintage Black', price: 189000, stock: 35 },
                        { sku: 'STR-OVR-BLK-L', size: 'L', color: 'Vintage Black', price: 189000, stock: 40 },
                        { sku: 'STR-OVR-BLK-XL', size: 'XL', color: 'Vintage Black', price: 189000, stock: 20 },
                        { sku: 'STR-OVR-BLK-XXL', size: 'XXL', color: 'Vintage Black', price: 199000, stock: 15 },
                        { sku: 'STR-OVR-WHT-S', size: 'S', color: 'Off-White', price: 189000, stock: 20 },
                        { sku: 'STR-OVR-WHT-M', size: 'M', color: 'Off-White', price: 189000, stock: 30 },
                        { sku: 'STR-OVR-WHT-L', size: 'L', color: 'Off-White', price: 189000, stock: 35 },
                        { sku: 'STR-OVR-WHT-XL', size: 'XL', color: 'Off-White', price: 189000, stock: 15 },
                        { sku: 'STR-OVR-SGE-M', size: 'M', color: 'Sage Green', price: 189000, stock: 20 },
                        { sku: 'STR-OVR-SGE-L', size: 'L', color: 'Sage Green', price: 189000, stock: 25 },
                    ],
                },
            },
        });
    }
    if (!catalogOnly ||
        !(await prisma.product.findUnique({ where: { slug: 'signature-boxy-fleece-hoodie' } }))) {
        await prisma.product.create({
            data: {
                categoryId: categoryStreetwear.id,
                name: 'Signature Boxy Fleece Hoodie',
                slug: 'signature-boxy-fleece-hoodie',
                description: '400 GSM heavyweight brushed fleece with a double-layered structured hood. Finished with concealed side pockets and subtle FORME tonal embroidery on the sleeve cuff.',
                basePrice: 389000,
                isActive: true,
                images: {
                    create: [
                        {
                            imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1000&auto=format&fit=crop',
                            isPrimary: true,
                            sortOrder: 1,
                        },
                        {
                            imageUrl: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=1000&auto=format&fit=crop',
                            isPrimary: false,
                            sortOrder: 2,
                        },
                    ],
                },
                variants: {
                    create: [
                        { sku: 'STR-HOD-BLK-S', size: 'S', color: 'Jet Black', price: 389000, stock: 15 },
                        { sku: 'STR-HOD-BLK-M', size: 'M', color: 'Jet Black', price: 389000, stock: 25 },
                        { sku: 'STR-HOD-BLK-L', size: 'L', color: 'Jet Black', price: 389000, stock: 30 },
                        { sku: 'STR-HOD-BLK-XL', size: 'XL', color: 'Jet Black', price: 389000, stock: 12 },
                        { sku: 'STR-HOD-GRY-M', size: 'M', color: 'Heather Grey', price: 389000, stock: 20 },
                        { sku: 'STR-HOD-GRY-L', size: 'L', color: 'Heather Grey', price: 389000, stock: 25 },
                        { sku: 'STR-HOD-GRY-XL', size: 'XL', color: 'Heather Grey', price: 389000, stock: 10 },
                    ],
                },
            },
        });
    }
    if (!catalogOnly ||
        !(await prisma.product.findUnique({ where: { slug: 'vanguard-graphic-acid-wash-tee' } }))) {
        await prisma.product.create({
            data: {
                categoryId: categoryStreetwear.id,
                name: 'Vanguard Graphic Acid Wash Tee',
                slug: 'vanguard-graphic-acid-wash-tee',
                description: 'Individually enzyme-washed for a distinct vintage texture. High-density screen print with the FORME typography and architectural geometric accents across the back.',
                basePrice: 219000,
                isActive: true,
                images: {
                    create: [
                        {
                            imageUrl: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=1000&auto=format&fit=crop',
                            isPrimary: true,
                            sortOrder: 1,
                        },
                    ],
                },
                variants: {
                    create: [
                        { sku: 'STR-GRP-CHR-M', size: 'M', color: 'Acid Charcoal', price: 219000, stock: 20 },
                        { sku: 'STR-GRP-CHR-L', size: 'L', color: 'Acid Charcoal', price: 219000, stock: 25 },
                        { sku: 'STR-GRP-CHR-XL', size: 'XL', color: 'Acid Charcoal', price: 219000, stock: 15 },
                    ],
                },
            },
        });
    }
    if (!catalogOnly ||
        !(await prisma.product.findUnique({ where: { slug: 'essential-supima-crewneck-tee' } }))) {
        await prisma.product.create({
            data: {
                categoryId: categoryCasual.id,
                name: 'Essential Supima Crewneck Tee',
                slug: 'essential-supima-crewneck-tee',
                description: '100% American Supima cotton with extra-long staple fibers for unparalleled softness and drape. Tailored standard fit perfect for layering or solo wear.',
                basePrice: 149000,
                isActive: true,
                images: {
                    create: [
                        {
                            imageUrl: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?q=80&w=1000&auto=format&fit=crop',
                            isPrimary: true,
                            sortOrder: 1,
                        },
                    ],
                },
                variants: {
                    create: [
                        { sku: 'CSL-KOS-WHT-S', size: 'S', color: 'Pure White', price: 149000, stock: 30 },
                        { sku: 'CSL-KOS-WHT-M', size: 'M', color: 'Pure White', price: 149000, stock: 40 },
                        { sku: 'CSL-KOS-WHT-L', size: 'L', color: 'Pure White', price: 149000, stock: 35 },
                        { sku: 'CSL-KOS-NVY-M', size: 'M', color: 'Deep Navy', price: 149000, stock: 25 },
                        { sku: 'CSL-KOS-NVY-L', size: 'L', color: 'Deep Navy', price: 149000, stock: 30 },
                    ],
                },
            },
        });
    }
    if (!catalogOnly ||
        !(await prisma.product.findUnique({ where: { slug: 'relaxed-camp-collar-linen-shirt' } }))) {
        await prisma.product.create({
            data: {
                categoryId: categoryCasual.id,
                name: 'Relaxed Camp Collar Linen Shirt',
                slug: 'relaxed-camp-collar-linen-shirt',
                description: 'Woven from pure French flax linen. Features an open Cuban camp collar and subtle mother-of-pearl buttons. Unrestricted comfort for sunny days and warm evenings.',
                basePrice: 289000,
                isActive: true,
                images: {
                    create: [
                        {
                            imageUrl: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=1000&auto=format&fit=crop',
                            isPrimary: true,
                            sortOrder: 1,
                        },
                    ],
                },
                variants: {
                    create: [
                        { sku: 'CSL-KMJ-SND-S', size: 'S', color: 'Natural Sand', price: 289000, stock: 15 },
                        { sku: 'CSL-KMJ-SND-M', size: 'M', color: 'Natural Sand', price: 289000, stock: 25 },
                        { sku: 'CSL-KMJ-SND-L', size: 'L', color: 'Natural Sand', price: 289000, stock: 20 },
                        { sku: 'CSL-KMJ-OLV-M', size: 'M', color: 'Dusty Olive', price: 289000, stock: 20 },
                        { sku: 'CSL-KMJ-OLV-L', size: 'L', color: 'Dusty Olive', price: 289000, stock: 18 },
                    ],
                },
            },
        });
    }
    if (!catalogOnly ||
        !(await prisma.product.findUnique({ where: { slug: 'relaxed-tapered-chino-trousers' } }))) {
        await prisma.product.create({
            data: {
                categoryId: categoryCasual.id,
                name: 'Relaxed Tapered Chino Trousers',
                slug: 'relaxed-tapered-chino-trousers',
                description: 'Cotton-stretch twill fabric with an elasticated waistband and internal drawstring. Roomy through the thigh with a clean taper down to the ankle.',
                basePrice: 329000,
                isActive: true,
                images: {
                    create: [
                        {
                            imageUrl: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?q=80&w=1000&auto=format&fit=crop',
                            isPrimary: true,
                            sortOrder: 1,
                        },
                    ],
                },
                variants: {
                    create: [
                        { sku: 'CSL-CLN-KHK-S', size: 'S', color: 'Warm Khaki', price: 329000, stock: 20 },
                        { sku: 'CSL-CLN-KHK-M', size: 'M', color: 'Warm Khaki', price: 329000, stock: 30 },
                        { sku: 'CSL-CLN-KHK-L', size: 'L', color: 'Warm Khaki', price: 329000, stock: 25 },
                        { sku: 'CSL-CLN-CHR-M', size: 'M', color: 'Charcoal Grey', price: 329000, stock: 20 },
                        { sku: 'CSL-CLN-CHR-L', size: 'L', color: 'Charcoal Grey', price: 329000, stock: 22 },
                    ],
                },
            },
        });
    }
    if (!catalogOnly ||
        !(await prisma.product.findUnique({ where: { slug: 'structured-modern-tailored-blazer' } }))) {
        await prisma.product.create({
            data: {
                categoryId: categoryFormal.id,
                name: 'Structured Modern Tailored Blazer',
                slug: 'structured-modern-tailored-blazer',
                description: 'Italian wool-blend single-breasted blazer with notch lapels, pick stitching, and full satin interior lining. Designed with an assertive shoulder and sharp modern silhouette.',
                basePrice: 699000,
                isActive: true,
                images: {
                    create: [
                        {
                            imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1000&auto=format&fit=crop',
                            isPrimary: true,
                            sortOrder: 1,
                        },
                    ],
                },
                variants: {
                    create: [
                        { sku: 'FRM-BLZ-BLK-M', size: 'M', color: 'Midnight Black', price: 699000, stock: 15 },
                        { sku: 'FRM-BLZ-BLK-L', size: 'L', color: 'Midnight Black', price: 699000, stock: 20 },
                        { sku: 'FRM-BLZ-BLK-XL', size: 'XL', color: 'Midnight Black', price: 699000, stock: 10 },
                        { sku: 'FRM-BLZ-GRY-M', size: 'M', color: 'Slate Grey', price: 699000, stock: 12 },
                        { sku: 'FRM-BLZ-GRY-L', size: 'L', color: 'Slate Grey', price: 699000, stock: 15 },
                    ],
                },
            },
        });
    }
    if (!catalogOnly ||
        !(await prisma.product.findUnique({ where: { slug: 'slim-easy-iron-oxford-dress-shirt' } }))) {
        await prisma.product.create({
            data: {
                categoryId: categoryFormal.id,
                name: 'Slim Easy-Iron Oxford Dress Shirt',
                slug: 'slim-easy-iron-oxford-dress-shirt',
                description: '100-ply two-fold Egyptian cotton with a subtle luster and crease-resistant treatment. Features a spread collar and structured convertible cuffs.',
                basePrice: 299000,
                isActive: true,
                images: {
                    create: [
                        {
                            imageUrl: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=1000&auto=format&fit=crop',
                            isPrimary: true,
                            sortOrder: 1,
                        },
                    ],
                },
                variants: {
                    create: [
                        { sku: 'FRM-KMJ-WHT-S', size: 'S', color: 'Crisp White', price: 299000, stock: 25 },
                        { sku: 'FRM-KMJ-WHT-M', size: 'M', color: 'Crisp White', price: 299000, stock: 35 },
                        { sku: 'FRM-KMJ-WHT-L', size: 'L', color: 'Crisp White', price: 299000, stock: 30 },
                        { sku: 'FRM-KMJ-WHT-XL', size: 'XL', color: 'Crisp White', price: 299000, stock: 18 },
                        { sku: 'FRM-KMJ-BLU-M', size: 'M', color: 'Sky Blue', price: 299000, stock: 25 },
                        { sku: 'FRM-KMJ-BLU-L', size: 'L', color: 'Sky Blue', price: 299000, stock: 25 },
                    ],
                },
            },
        });
    }
    if (!catalogOnly ||
        !(await prisma.product.findUnique({ where: { slug: 'smart-tapered-wool-touch-trousers' } }))) {
        await prisma.product.create({
            data: {
                categoryId: categoryFormal.id,
                name: 'Smart Tapered Wool-Touch Trousers',
                slug: 'smart-tapered-wool-touch-trousers',
                description: 'Sharp front crease with side buckle adjusters and a tailored tapered leg. Engineered with anti-wrinkle poly-viscose for all-day crispness.',
                basePrice: 359000,
                isActive: true,
                images: {
                    create: [
                        {
                            imageUrl: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=1000&auto=format&fit=crop',
                            isPrimary: true,
                            sortOrder: 1,
                        },
                    ],
                },
                variants: {
                    create: [
                        { sku: 'FRM-CLN-BLK-S', size: 'S', color: 'Jet Black', price: 359000, stock: 20 },
                        { sku: 'FRM-CLN-BLK-M', size: 'M', color: 'Jet Black', price: 359000, stock: 30 },
                        { sku: 'FRM-CLN-BLK-L', size: 'L', color: 'Jet Black', price: 359000, stock: 25 },
                        { sku: 'FRM-CLN-NVY-M', size: 'M', color: 'Dark Navy', price: 359000, stock: 20 },
                        { sku: 'FRM-CLN-NVY-L', size: 'L', color: 'Dark Navy', price: 359000, stock: 20 },
                    ],
                },
            },
        });
    }
    const additionalProducts = [
        {
            categoryId: categoryStreetwear.id,
            name: 'Boxy Heavy Cotton T-Shirt',
            slug: 'boxy-heavy-cotton-t-shirt',
            description: 'A relaxed boxy-fit tee made from substantial cotton jersey with a clean, structured drape.',
            basePrice: 199000,
            imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'STW-BOX-TEE',
            color: 'Washed Black',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryStreetwear.id,
            name: 'Vintage Wash Denim Jacket',
            slug: 'vintage-wash-denim-jacket',
            description: 'A mid-weight denim jacket with a vintage wash, metal buttons, and practical chest pockets.',
            basePrice: 549000,
            imageUrl: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'STW-DEN-JKT',
            color: 'Vintage Blue',
            sizes: ['M', 'L', 'XL'],
        },
        {
            categoryId: categoryStreetwear.id,
            name: 'Utility Cargo Jogger',
            slug: 'utility-cargo-jogger',
            description: 'Tapered utility joggers with roomy cargo pockets and an adjustable waist for everyday movement.',
            basePrice: 379000,
            imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'STW-UTL-JGR',
            color: 'Olive',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryStreetwear.id,
            name: 'Textured Utility Overshirt',
            slug: 'textured-utility-overshirt',
            description: 'A versatile textured overshirt with a relaxed profile, designed to layer over tees and knits.',
            basePrice: 429000,
            imageUrl: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'STW-UTL-OVR',
            color: 'Stone',
            sizes: ['S', 'M', 'L'],
        },
        {
            categoryId: categoryStreetwear.id,
            name: 'Minimal Graphic Print Tee',
            slug: 'minimal-graphic-print-tee',
            description: 'Soft cotton jersey with a restrained graphic print and an easy everyday fit.',
            basePrice: 219000,
            imageUrl: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'STW-GRP-TEE',
            color: 'Off-White',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryStreetwear.id,
            name: 'Classic Zip Bomber Jacket',
            slug: 'classic-zip-bomber-jacket',
            description: 'A clean zip-front bomber with ribbed trims and a lightweight lining for transitional weather.',
            basePrice: 589000,
            imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'STW-BMB-JKT',
            color: 'Black',
            sizes: ['M', 'L', 'XL'],
        },
        {
            categoryId: categoryStreetwear.id,
            name: 'Relaxed Fit Cargo Shorts',
            slug: 'relaxed-fit-cargo-shorts',
            description: 'Relaxed cotton cargo shorts with functional pockets and a comfortable mid-rise waist.',
            basePrice: 279000,
            imageUrl: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'STW-CRG-SHT',
            color: 'Charcoal',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryCasual.id,
            name: 'Cotton Pique Polo Shirt',
            slug: 'cotton-pique-polo-shirt',
            description: 'A breathable cotton pique polo with a neat collar and a refined regular fit.',
            basePrice: 229000,
            imageUrl: 'https://images.unsplash.com/photo-1622445275463-afa2ab738c34?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'CSL-PIQ-POL',
            color: 'Navy',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryCasual.id,
            name: 'Linen Blend Drawstring Trousers',
            slug: 'linen-blend-drawstring-trousers',
            description: 'Lightweight linen-blend trousers with a drawstring waist and an easy tapered leg.',
            basePrice: 349000,
            imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'CSL-LIN-TRS',
            color: 'Natural',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryCasual.id,
            name: 'Straight Fit Indigo Jeans',
            slug: 'straight-fit-indigo-jeans',
            description: 'Everyday straight-leg denim in a versatile indigo wash with a comfortable cotton feel.',
            basePrice: 399000,
            imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'CSL-IND-JNS',
            color: 'Indigo',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryCasual.id,
            name: 'Relaxed Short Sleeve Shirt',
            slug: 'relaxed-short-sleeve-shirt',
            description: 'A versatile short sleeve shirt with a relaxed silhouette and a soft, breathable hand feel.',
            basePrice: 269000,
            imageUrl: 'https://images.unsplash.com/photo-1603252109303-2751441dd157?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'CSL-SS-SHR',
            color: 'Light Blue',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryCasual.id,
            name: 'Classic Crewneck Sweatshirt',
            slug: 'classic-crewneck-sweatshirt',
            description: 'A soft brushed-fleece crewneck finished with ribbed cuffs, hem, and a classic fit.',
            basePrice: 329000,
            imageUrl: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'CSL-CRW-SWT',
            color: 'Heather Grey',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryCasual.id,
            name: 'Everyday Cotton Chino Shorts',
            slug: 'everyday-cotton-chino-shorts',
            description: 'Clean, easy-wearing chino shorts cut from comfortable cotton twill for warm-weather days.',
            basePrice: 259000,
            imageUrl: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'CSL-CHN-SHT',
            color: 'Sand',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryCasual.id,
            name: 'Fine Knit Button Cardigan',
            slug: 'fine-knit-button-cardigan',
            description: 'A lightweight fine-knit cardigan with a button front, made for effortless layering.',
            basePrice: 419000,
            imageUrl: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'CSL-FKN-CDG',
            color: 'Cream',
            sizes: ['S', 'M', 'L'],
        },
        {
            categoryId: categoryFormal.id,
            name: 'Modern Double Breasted Blazer',
            slug: 'modern-double-breasted-blazer',
            description: 'A modern double-breasted blazer with a defined shoulder and a clean, tailored profile.',
            basePrice: 749000,
            imageUrl: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'FRM-DBL-BLZ',
            color: 'Midnight Navy',
            sizes: ['M', 'L', 'XL'],
        },
        {
            categoryId: categoryFormal.id,
            name: 'Tailored Pleated Dress Trousers',
            slug: 'tailored-pleated-dress-trousers',
            description: 'Smart pleated trousers with a tailored taper, designed for polished formal dressing.',
            basePrice: 429000,
            imageUrl: 'https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'FRM-PLT-TRS',
            color: 'Charcoal',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryFormal.id,
            name: 'Tailored Formal Waistcoat',
            slug: 'tailored-formal-waistcoat',
            description: 'A refined five-button waistcoat with an adjustable back strap for a neat formal finish.',
            basePrice: 389000,
            imageUrl: 'https://images.unsplash.com/photo-1598032895397-b9472444bf93?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'FRM-WST-VST',
            color: 'Black',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryFormal.id,
            name: 'Textured Cotton Dress Shirt',
            slug: 'textured-cotton-dress-shirt',
            description: 'A crisp textured cotton shirt with a structured collar and versatile tailored fit.',
            basePrice: 319000,
            imageUrl: 'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'FRM-TEX-SHR',
            color: 'White',
            sizes: ['S', 'M', 'L', 'XL'],
        },
        {
            categoryId: categoryFormal.id,
            name: 'Slim Fit Formal Suit Jacket',
            slug: 'slim-fit-formal-suit-jacket',
            description: 'A versatile single-breasted suit jacket with notch lapels and a contemporary slim fit.',
            basePrice: 679000,
            imageUrl: 'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'FRM-SLM-JKT',
            color: 'Dark Grey',
            sizes: ['M', 'L', 'XL'],
        },
        {
            categoryId: categoryFormal.id,
            name: 'Classic Oxford Formal Shirt',
            slug: 'classic-oxford-formal-shirt',
            description: 'A timeless Oxford shirt with a button-down collar, subtle texture, and a polished finish.',
            basePrice: 289000,
            imageUrl: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?q=80&w=1000&auto=format&fit=crop',
            skuPrefix: 'FRM-OXF-SHR',
            color: 'Pale Blue',
            sizes: ['S', 'M', 'L', 'XL'],
        },
    ];
    let addedAdditionalProducts = 0;
    for (const product of additionalProducts) {
        if (await prisma.product.findUnique({ where: { slug: product.slug } })) {
            continue;
        }
        await prisma.product.create({
            data: {
                categoryId: product.categoryId,
                name: product.name,
                slug: product.slug,
                description: product.description,
                basePrice: product.basePrice,
                isActive: true,
                images: {
                    create: {
                        imageUrl: product.imageUrl,
                        isPrimary: true,
                        sortOrder: 1,
                    },
                },
                variants: {
                    create: product.sizes.map((size, index) => ({
                        sku: `${product.skuPrefix}-${size}`,
                        size,
                        color: product.color,
                        price: product.basePrice,
                        stock: 15 + index * 5,
                    })),
                },
            },
        });
        addedAdditionalProducts += 1;
    }
    console.log(`✨ Added ${addedAdditionalProducts} additional catalog products.`);
    console.log(catalogOnly
        ? '✨ Missing catalog products were added; existing products and unrelated data were preserved.'
        : '✨ 29 Products across Streetwear, Casual, and Formal seeded with variants and gallery images.');
    console.log('🎉 Seeding successfully finished!');
}
main()
    .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map