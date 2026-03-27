import { PartialType } from '@nestjs/swagger';
import { CreateScolariteFunctionDto } from './create-scolarite-function.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateScolariteFunctionDto extends PartialType(CreateScolariteFunctionDto) {}
export class FilterPlanningDto extends PartialType(CreateScolariteFunctionDto){
  @IsOptional()
  @IsString()
  niveau?: string; // ex: "1CS", "2CS", "3CS"

  @IsOptional()
  @IsString()
  @IsIn(['emploi_du_temps', 'examen', 'all'])
  type?: 'emploi_du_temps' | 'examen' | 'all'; // type de planning

  @IsOptional()
  @IsString()
  specialite?: string; // ex: "GL", "SIW", etc.

  @IsOptional()
  @IsString()
  semestre?: string; // ex: "S1", "S2" — filtré via typeSeance ou date
}