import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class GoogleLoginDto {
  @ApiProperty({ description: 'Google OpenID Connect ID token' })
  @IsString()
  @IsNotEmpty()
  credential: string;
}
