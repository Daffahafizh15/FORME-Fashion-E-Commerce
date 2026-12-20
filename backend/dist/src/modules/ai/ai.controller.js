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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const ai_service_1 = require("./ai.service");
const ai_dto_1 = require("./dto/ai.dto");
const optional_jwt_auth_guard_1 = require("../../common/guards/optional-jwt-auth.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let AiController = class AiController {
    constructor(aiService) {
        this.aiService = aiService;
    }
    async stylistChat(dto, user, req) {
        const rateKey = user?.id ? `user:${user.id}` : `ip:${req.ip || 'unknown'}`;
        this.aiService.enforceRateLimit(rateKey);
        return this.aiService.stylistChat(dto, Boolean(user));
    }
    async recommendSize(dto, userId) {
        this.aiService.enforceRateLimit(`user:${userId}`);
        return this.aiService.recommendSize(dto);
    }
};
exports.AiController = AiController;
__decorate([
    (0, common_1.Post)('stylist/chat'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.UseGuards)(optional_jwt_auth_guard_1.OptionalJwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, swagger_1.ApiOperation)({
        summary: 'AI Fashion Stylist Storefront (Dapat diakses Guest & Customer)',
        description: 'Asisten belanja berbasis Gemini AI yang terhubung ke katalog dan stok real-time FORME.',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Respon AI Stylist berhasil dibuat' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ai_dto_1.StylistChatDto, Object, Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "stylistChat", null);
__decorate([
    (0, common_1.Post)('size-advisor'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, swagger_1.ApiOperation)({
        summary: 'AI Size Advisor (Khusus User Login pada halaman detail produk)',
        description: 'Merekomendasikan ukuran pakaian FORME berdasarkan tinggi, berat badan, preferensi fit, dan stok varian tersedia.',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Rekomendasi ukuran berhasil dibuat' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ai_dto_1.SizeAdvisorDto, String]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "recommendSize", null);
exports.AiController = AiController = __decorate([
    (0, swagger_1.ApiTags)('AI Assistant'),
    (0, common_1.Controller)('ai'),
    __metadata("design:paramtypes", [ai_service_1.AiService])
], AiController);
//# sourceMappingURL=ai.controller.js.map