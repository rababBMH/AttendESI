import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength,MaxLength,IsNotEmpty} from "class-validator";



export class AuthCredentialsDto {
    @ApiProperty({
         example: '123456346518',
         description: 'numéro d\'inscription de l\'étudiant avec 12 chiffres'
    })
   @IsString()
   @IsNotEmpty()
   @MinLength(12)
   @MaxLength(12)
   n_inscription: string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ description: 'mot_de_passe de l\'étudiant' })
    password: string;
}
export class forgotPasswordDto {
    @ApiProperty({
        example: 'user@esi-sba.dz',
        description: 'email de l\'étudiant dont on veut réinitialiser le mot de passe'
    })
    @IsString()
    @IsNotEmpty()
    email: string;
}
export class authCredentialsDtoemail{
    @ApiProperty({
         example: 'user@esi-sba.dz',
         description: 'email de l\'enseignant/admin/scolarite '
    })
   @IsString()
   @IsNotEmpty()
   @MinLength(12)
   @MaxLength(12)
   email: string;


    @IsString()
    @IsNotEmpty()
    @ApiProperty({ description: 'mot_de_passe de l\'étudiant' })
    password: string;
}

