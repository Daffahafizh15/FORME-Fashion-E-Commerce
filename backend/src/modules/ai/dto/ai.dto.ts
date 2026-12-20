import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class ChatHistoryItemDto {
  @ApiProperty({ enum: ['user', 'model'] })
  @IsIn(['user', 'model'])
  role: 'user' | 'model';

  @ApiProperty({ example: 'Ada hoodie hitam ukuran L?' })
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  text: string;
}

export class StylistChatDto {
  @ApiProperty({ example: 'Rekomendasikan outfit streetwear hitam di bawah 500 ribu' })
  @IsString()
  @MinLength(1, { message: 'Pesan tidak boleh kosong' })
  @MaxLength(1000, { message: 'Pesan maksimal 1000 karakter' })
  message: string;

  @ApiPropertyOptional({ type: [ChatHistoryItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChatHistoryItemDto)
  history?: ChatHistoryItemDto[];

  @ApiPropertyOptional({ example: 'forme-boxy-hoodie' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  currentProductSlug?: string;
}

export enum FitPreference {
  SLIM = 'SLIM',
  REGULAR = 'REGULAR',
  OVERSIZED = 'OVERSIZED',
}

export class SizeAdvisorDto {
  @ApiProperty({ example: 'forme-boxy-hoodie' })
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  productSlug: string;

  @ApiProperty({ example: 172, minimum: 120, maximum: 230 })
  @IsNumber()
  @Min(120)
  @Max(230)
  heightCm: number;

  @ApiProperty({ example: 66, minimum: 30, maximum: 200 })
  @IsNumber()
  @Min(30)
  @Max(200)
  weightKg: number;

  @ApiPropertyOptional({ enum: FitPreference, default: FitPreference.REGULAR })
  @IsOptional()
  @IsEnum(FitPreference)
  fitPreference?: FitPreference;

  @ApiPropertyOptional({ example: 'Bahu agak lebar' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  notes?: string;
}
