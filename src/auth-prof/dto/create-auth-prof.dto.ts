import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateAuthProfDto {
  @ApiProperty({ example: 'aaa@esi-sba.dz', description: 'email de l\'enseignant' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', description: ' mot de passe avec au moins 8 caractères' })
  @IsString()
  @MinLength(8)
  password: string;

}
export class ResetPasswordDto {

  @ApiProperty({ example: 'aaa@esi-sba.dz' , description: 'Email de professeur' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
  

  @MaxLength(6)
  @MinLength(6)
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: '123456' , description: 'OTP recu par email avec 6 chiffres' })
  otp: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @ApiProperty({ example: 'newPassword123!', description:"Nouvelle mot de passe avec au moins 8 caractères" })
  newPassword: string;
}
export class UpdatePasswordDto {
  @ApiProperty({ example: 'currentPassword123!', description: 'Mot de passe actuel' })
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @ApiProperty({ example: 'newPassword123!', description: 'Nouveau mot de passe' })
  @IsString()
  @IsNotEmpty()
  newPassword: string;
}