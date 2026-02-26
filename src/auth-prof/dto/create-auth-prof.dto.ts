import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateAuthProfDto {
  @ApiProperty({ example: 'aaa@esi-sba.dz', description: 'email de l\'enseignant' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', description: ' mot de passe' })
  @IsString()
  @MinLength(6)
  password: string;

  
}