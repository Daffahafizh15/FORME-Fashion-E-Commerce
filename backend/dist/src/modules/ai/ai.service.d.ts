import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../core/prisma/prisma.service';
import { SizeAdvisorDto, StylistChatDto } from './dto/ai.dto';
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
export declare class AiService {
    private readonly prisma;
    private readonly configService;
    private readonly logger;
    private readonly rateLimitMap;
    private readonly rateLimitWindowMs;
    private readonly rateLimitMaxRequests;
    constructor(prisma: PrismaService, configService: ConfigService);
    private getApiKey;
    private getModelName;
    private getClient;
    private generateWithModelFallback;
    enforceRateLimit(key: string): void;
    private formatProductSummary;
    private searchCatalogProducts;
    private getProductStockSummary;
    private getShippingZones;
    private getStylistToolDeclarations;
    stylistChat(dto: StylistChatDto, isAuthenticated: boolean): Promise<{
        message: string;
        data: {
            reply: string;
            recommendedProducts: AiRecommendedProduct[];
            aiConfigured: boolean;
            model: any;
        };
    }>;
    private buildFallbackStylistResponse;
    private computeDeterministicSize;
    recommendSize(dto: SizeAdvisorDto): Promise<{
        message: string;
        data: {
            recommendedSize: any;
            alternativeSize: any;
            inStock: boolean;
            availableColors: string[];
            reasoning: any;
            aiConfigured: boolean;
            model: string;
        };
    }>;
}
