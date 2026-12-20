import { Body, Controller, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AiService } from './ai.service';
import { SizeAdvisorDto, StylistChatDto } from './dto/ai.dto';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../../common/decorators/current-user.decorator';

@ApiTags('AI Assistant')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('stylist/chat')
  @HttpCode(HttpStatus.OK)
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'AI Fashion Stylist Storefront (Dapat diakses Guest & Customer)',
    description:
      'Asisten belanja berbasis Gemini AI yang terhubung ke katalog dan stok real-time FORME.',
  })
  @ApiResponse({ status: 200, description: 'Respon AI Stylist berhasil dibuat' })
  async stylistChat(
    @Body() dto: StylistChatDto,
    @CurrentUser() user: AuthenticatedUser | null,
    @Req() req: Request,
  ) {
    const rateKey = user?.id ? `user:${user.id}` : `ip:${req.ip || 'unknown'}`;
    this.aiService.enforceRateLimit(rateKey);
    return this.aiService.stylistChat(dto, Boolean(user));
  }

  @Post('size-advisor')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'AI Size Advisor (Khusus User Login pada halaman detail produk)',
    description:
      'Merekomendasikan ukuran pakaian FORME berdasarkan tinggi, berat badan, preferensi fit, dan stok varian tersedia.',
  })
  @ApiResponse({ status: 200, description: 'Rekomendasi ukuran berhasil dibuat' })
  async recommendSize(
    @Body() dto: SizeAdvisorDto,
    @CurrentUser('id') userId: string,
  ) {
    this.aiService.enforceRateLimit(`user:${userId}`);
    return this.aiService.recommendSize(dto);
  }
}
