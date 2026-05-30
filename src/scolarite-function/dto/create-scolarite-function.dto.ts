import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { IsArray, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateScolariteFunctionDto {}
export class CreateContactAdminScolariteDto extends PartialType(CreateScolariteFunctionDto) {
  @ApiProperty({ example: 'Impossible de modifier mon emploi du temps' })
  @IsString()
  @IsNotEmpty()
  sujet: string;
 
  @ApiProperty({ example: 'Bonjour, je rencontre un problème avec...' })
  @IsString()
  @IsNotEmpty()
  description: string;
 
  @ApiPropertyOptional({
    type: [String],
    example: ['/uploads/contact/temp/uuid.pdf'],
    description: 'URLs temporaires des fichiers uploadés',
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  fileUrls?: string[];
}

export class ModifierAbsenceExamenDto {
  @ApiProperty({ 
    description: "Liste des auth_id des étudiants absents", 
    example: ['student_auth_id_1', 'student_auth_id_2'] 
  })
  absences: string[]
  
  @ApiProperty({ 
    description: "Liste des auth_id des étudiants absents", 
    example: ['student_auth_id_1', 'student_auth_id_2'] 
  })
  presences: string[]
  ; 
}