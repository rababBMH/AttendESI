import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {CreateAuthProfDto} from '../../auth-prof/dto/create-auth-prof.dto';
import { IsArray, IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
export class CreateAuthServiceDeScolariteDto extends CreateAuthProfDto {}
    

export class ResetPasswordDto {

  @ApiProperty({ example: 'aaa@gmail.com' , description: 'Email de l\'étudiant' })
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
  @ApiProperty({ example: 'newPassword123!', description:"Nouvelle mot de passe au moins 8 caractères" })
  newPassword: string;
}
