import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsNotEmpty, IsString } from "class-validator";

export class CreateJustificatifDto {
 @ApiProperty({ example: 'Networking', description: 'Le nom de la matière' })
  @IsNotEmpty()
  @IsString()
  matiere: string;

  @ApiProperty({ example: '2026-03-08', description: 'La date de l\'absence' })
  @IsNotEmpty()
  @IsDateString()
  dateAbsence: string;

  @ApiProperty({ 
    example: 'Médical', 
    enum: ['Médical', 'Personnel', 'Administrative', 'Autre'],
    description: 'Le type de justification' 
  })
  @IsNotEmpty()
  @IsString()
  typeJustification: string;

  @ApiProperty({ example: 'Grippe sévère', description: 'La raison détaillée' })
  @IsNotEmpty()
  @IsString()
  raison: string;

  // @ApiProperty({ 
  //   example: 'EN_ATTENTE', 
  //   default: 'EN_ATTENTE',
  //   description: 'Le statut initial du justificatif' 
  // })
  // @IsNotEmpty()
  // @IsString()
  // status: string;
}
export class UpdateJustificatifDto extends (CreateJustificatifDto) {}
