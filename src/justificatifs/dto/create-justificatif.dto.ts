import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsNotEmpty, IsString } from "class-validator";

export class CreateJustificatifDto {
 @ApiProperty({ example: 'Networking', description: 'Le nom de la matière' })
  @IsNotEmpty()
  @IsString()
  matiere: string;

  @ApiProperty({ example: '2026-03-08', description: 'La date debut de l\'absence' })
  @IsNotEmpty()
  @IsDateString()
  date_AbsenceDebut: string;

  @ApiProperty({ example: '2026-03-08', description: 'La date finale de l\'absence' })
  @IsNotEmpty()
  @IsDateString()
  date_AbsenceFin: string;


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

  
}
export class UpdateJustificatifDto extends (CreateJustificatifDto) {}
