import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength,MaxLength,IsNotEmpty, IsEmail, Min} from "class-validator";



export class AuthCredentialsDto {
    @ApiProperty({
         example: 'aaa@esi-sba.dz',
         description: 'email de l\'étudiant'
    })
   @IsNotEmpty()
   @IsEmail()
   email: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ description: 'mot_de_passe de l\'étudiant au moins 8 caractères' })
    password: string;
}
export class forgotPasswordDto {
    @ApiProperty({
        example: 'aaa@esi-sba.dz',
        description: 'email de l\'étudiant dont on veut réinitialiser le mot de passe'
    })
    @IsString()
    @IsNotEmpty()
    email: string;
}
export class authCredentialsDtoemail{
    @ApiProperty({
         example: 'aaa@esi-sba.dz',
         description: 'email de l\'enseignant/admin/scolarite '
    })
   @IsString()
   @IsNotEmpty()
   @MinLength(12)
   @MaxLength(12)
   email: string;


  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @ApiProperty({ description: 'mot_de_passe de l\'étudiant au moins 8 caractères ' })
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty({ 
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', 
    description: 'The refresh token returned from login' 
  })
  refresh_token: string;
}

export class SendOtpDto { 
  @ApiProperty({ example: '[email protected]' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class VerifyOtpDto {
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
}

export class ResetPasswordDto {

  @ApiProperty({ example: 'aaa@gmail.com' , description: 'Email de l\'étudiant' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
  

  @MaxLength(6)
  @MinLength(6)
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: '123456' , description: 'OTP recu par email' })
  otp: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @ApiProperty({ example: 'newPassword123!', description:"Nouvelle mot de passe au moins 8 caractères" })
  newPassword: string;
}

export class UpdateFcmTokenDto {
  @ApiProperty({
    description: 'Le token FCM généré par Firebase pour l appareil de l étudiant',
    example: 'fcm_token_xyz_123456...',
  })
  @IsString()
  @IsNotEmpty()
  fcmToken: string;
}