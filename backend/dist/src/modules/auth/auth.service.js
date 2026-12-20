"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../../core/prisma/prisma.service");
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const crypto_1 = require("crypto");
const google_auth_library_1 = require("google-auth-library");
let AuthService = class AuthService {
    constructor(prisma, jwtService, configService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.configService = configService;
        this.googleClient = new google_auth_library_1.OAuth2Client();
    }
    async loginWithGoogle(credential) {
        const clientId = this.configService.get('GOOGLE_CLIENT_ID');
        if (!clientId) {
            throw new common_1.ServiceUnavailableException('Login Google belum dikonfigurasi di backend');
        }
        let payload;
        try {
            const ticket = await this.googleClient.verifyIdToken({
                idToken: credential,
                audience: clientId,
            });
            payload = ticket.getPayload();
        }
        catch {
            throw new common_1.UnauthorizedException('Token Google tidak valid atau kedaluwarsa');
        }
        const email = payload?.email?.toLowerCase().trim();
        if (!email || !payload?.sub || payload.email_verified !== true) {
            throw new common_1.UnauthorizedException('Akun Google harus memiliki email terverifikasi');
        }
        const user = await this.prisma.user.upsert({
            where: { email },
            update: {},
            create: {
                fullName: payload.name?.trim() || email,
                email,
                passwordHash: await bcrypt.hash((0, crypto_1.randomBytes)(32).toString('hex'), 10),
                role: client_1.Role.CUSTOMER,
                cart: { create: {} },
            },
        });
        if (user.role !== client_1.Role.CUSTOMER) {
            throw new common_1.UnauthorizedException('Administrator harus masuk menggunakan email dan password admin');
        }
        const token = this.generateToken(user.id, user.email, user.role);
        return {
            message: 'Login Google berhasil',
            data: {
                accessToken: token,
                user: {
                    id: user.id,
                    fullName: user.fullName,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                },
            },
        };
    }
    async login(dto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email.toLowerCase().trim() },
        });
        if (!user || user.role !== client_1.Role.ADMIN) {
            throw new common_1.UnauthorizedException('Email atau password tidak sesuai');
        }
        const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isMatch) {
            throw new common_1.UnauthorizedException('Email atau password tidak sesuai');
        }
        const token = this.generateToken(user.id, user.email, user.role);
        return {
            message: 'Login berhasil',
            data: {
                accessToken: token,
                user: {
                    id: user.id,
                    fullName: user.fullName,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                },
            },
        };
    }
    async getProfile(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                fullName: true,
                email: true,
                phone: true,
                role: true,
                createdAt: true,
                addresses: {
                    orderBy: { isDefault: 'desc' },
                    include: {
                        shippingZone: true,
                    },
                },
                cart: {
                    include: {
                        items: true,
                    },
                },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('Profil pengguna tidak ditemukan');
        }
        const totalCartItems = user.cart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;
        return {
            message: 'Profil pengguna berhasil dimuat',
            data: {
                ...user,
                cartCount: totalCartItems,
            },
        };
    }
    generateToken(userId, email, role) {
        const payload = { sub: userId, email, role };
        return this.jwtService.sign(payload);
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map