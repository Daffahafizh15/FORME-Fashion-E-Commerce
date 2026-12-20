import { Request } from 'express';
import { AiService } from './ai.service';
import { SizeAdvisorDto, StylistChatDto } from './dto/ai.dto';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
export declare class AiController {
    private readonly aiService;
    constructor(aiService: AiService);
    stylistChat(dto: StylistChatDto, user: AuthenticatedUser | null, req: Request): Promise<{
        message: string;
        data: {
            reply: string;
            recommendedProducts: import("./ai.service").AiRecommendedProduct[];
            aiConfigured: boolean;
            model: any;
        };
    }>;
    recommendSize(dto: SizeAdvisorDto, userId: string): Promise<{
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
