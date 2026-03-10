import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, MinLength } from "class-validator";

export class CreateContacterAdminDto {
  @ApiProperty({ example: 'Problème de planning', description: 'Le sujet de la demande' })
  @IsNotEmpty()
  @IsString()
  @MinLength(5)
  sujet: string;

  @ApiProperty({ example: 'Je ne trouve pas mon groupe...', description: 'Détails du problème' })
  @IsNotEmpty()
  @IsString()
  @MinLength(10)
  description: string;
}
