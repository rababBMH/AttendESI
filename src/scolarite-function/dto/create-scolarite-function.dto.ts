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
