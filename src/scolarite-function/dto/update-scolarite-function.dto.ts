import { PartialType } from '@nestjs/swagger';
import { CreateScolariteFunctionDto } from './create-scolarite-function.dto';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdateScolariteFunctionDto extends PartialType(CreateScolariteFunctionDto) {}
export class FilterEmploiDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim()) // ✅ trim automatique
  niveau?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim()) // ✅ trim automatique
  specialite?: string;
}