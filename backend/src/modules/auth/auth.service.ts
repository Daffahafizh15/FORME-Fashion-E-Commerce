import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../core/prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { OAuth2Client } from 'google-auth-library';

@Injectable()
export class AuthService {
  private readonly googleClient = new OAuth2Client();

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async loginWithGoogle(credential: string) {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    if (!clientId) {
      throw new ServiceUnavailableException('Login Google belum dikonfigurasi di backend');
    }

    let payload;
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });
      payload = ticket.getPayload();
    } catch {
      throw new UnauthorizedException('Token Google tidak valid atau kedaluwarsa');
    }

    const email = payload?.email?.toLowerCase().trim();
    if (!email || !payload?.sub || payload.email_verified !== true) {
      throw new UnauthorizedException('Akun Google harus memiliki email terverifikasi');
    }

    const user = await this.prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        fullName: payload.name?.trim() || email,
        email,
        passwordHash: await bcrypt.hash(randomBytes(32).toString('hex'), 10),
        role: Role.CUSTOMER,
        cart: { create: {} },
      },
    });

    if (user.role !== Role.CUSTOMER) {
      throw new UnauthorizedException('Administrator harus masuk menggunakan email dan password admin');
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

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });

    if (!user || user.role !== Role.ADMIN) {
      throw new UnauthorizedException('Email atau password tidak sesuai');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Email atau password tidak sesuai');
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

  async getProfile(userId: string) {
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
      throw new NotFoundException('Profil pengguna tidak ditemukan');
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

  private generateToken(userId: string, email: string, role: string): string {
    const payload = { sub: userId, email, role };
    return this.jwtService.sign(payload);
  }
}
