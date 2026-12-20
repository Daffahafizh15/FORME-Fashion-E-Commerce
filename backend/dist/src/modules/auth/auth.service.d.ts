import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../core/prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
export declare class AuthService {
    private prisma;
    private jwtService;
    private configService;
    private readonly googleClient;
    constructor(prisma: PrismaService, jwtService: JwtService, configService: ConfigService);
    loginWithGoogle(credential: string): Promise<{
        message: string;
        data: {
            accessToken: string;
            user: {
                id: string;
                fullName: string;
                email: string;
                phone: string;
                role: "CUSTOMER";
            };
        };
    }>;
    login(dto: LoginDto): Promise<{
        message: string;
        data: {
            accessToken: string;
            user: {
                id: string;
                fullName: string;
                email: string;
                phone: string;
                role: "ADMIN";
            };
        };
    }>;
    getProfile(userId: string): Promise<{
        message: string;
        data: {
            cartCount: number;
            id: string;
            fullName: string;
            email: string;
            phone: string;
            role: import(".prisma/client").$Enums.Role;
            createdAt: Date;
            addresses: ({
                shippingZone: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    name: string;
                    description: string | null;
                    rate: import("@prisma/client/runtime/library").Decimal;
                    isActive: boolean;
                };
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                isDefault: boolean;
                label: string;
                recipientName: string;
                phoneNumber: string;
                fullAddress: string;
                city: string;
                province: string;
                postalCode: string;
                shippingZoneId: string;
            })[];
            cart: {
                items: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    quantity: number;
                    cartId: string;
                    variantId: string;
                }[];
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
            };
        };
    }>;
    private generateToken;
}
