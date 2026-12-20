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
exports.SizeAdvisorDto = exports.FitPreference = exports.StylistChatDto = exports.ChatHistoryItemDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class ChatHistoryItemDto {
}
exports.ChatHistoryItemDto = ChatHistoryItemDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['user', 'model'] }),
    (0, class_validator_1.IsIn)(['user', 'model']),
    __metadata("design:type", String)
], ChatHistoryItemDto.prototype, "role", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Ada hoodie hitam ukuran L?' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    (0, class_validator_1.MaxLength)(2000),
    __metadata("design:type", String)
], ChatHistoryItemDto.prototype, "text", void 0);
class StylistChatDto {
}
exports.StylistChatDto = StylistChatDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Rekomendasikan outfit streetwear hitam di bawah 500 ribu' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1, { message: 'Pesan tidak boleh kosong' }),
    (0, class_validator_1.MaxLength)(1000, { message: 'Pesan maksimal 1000 karakter' }),
    __metadata("design:type", String)
], StylistChatDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: [ChatHistoryItemDto] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ChatHistoryItemDto),
    __metadata("design:type", Array)
], StylistChatDto.prototype, "history", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'forme-boxy-hoodie' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], StylistChatDto.prototype, "currentProductSlug", void 0);
var FitPreference;
(function (FitPreference) {
    FitPreference["SLIM"] = "SLIM";
    FitPreference["REGULAR"] = "REGULAR";
    FitPreference["OVERSIZED"] = "OVERSIZED";
})(FitPreference || (exports.FitPreference = FitPreference = {}));
class SizeAdvisorDto {
}
exports.SizeAdvisorDto = SizeAdvisorDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'forme-boxy-hoodie' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(1),
    (0, class_validator_1.MaxLength)(150),
    __metadata("design:type", String)
], SizeAdvisorDto.prototype, "productSlug", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 172, minimum: 120, maximum: 230 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(120),
    (0, class_validator_1.Max)(230),
    __metadata("design:type", Number)
], SizeAdvisorDto.prototype, "heightCm", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 66, minimum: 30, maximum: 200 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(30),
    (0, class_validator_1.Max)(200),
    __metadata("design:type", Number)
], SizeAdvisorDto.prototype, "weightKg", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: FitPreference, default: FitPreference.REGULAR }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(FitPreference),
    __metadata("design:type", String)
], SizeAdvisorDto.prototype, "fitPreference", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Bahu agak lebar' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(300),
    __metadata("design:type", String)
], SizeAdvisorDto.prototype, "notes", void 0);
//# sourceMappingURL=ai.dto.js.map