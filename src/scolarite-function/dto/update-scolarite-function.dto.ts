import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateScolariteFunctionDto } from './create-scolarite-function.dto';
import { IsArray, IsDateString, IsIn, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Transform, Type } from 'class-transformer';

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
export class CreateAbsenceExamenDto {
  @ApiProperty({ example: '1CS' })
  @IsString()
  situation: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  examenId: number;

  @ApiProperty({ example: ['auth_id_1', 'auth_id_2'] })
  @IsArray()
  absences: string[]; // auth_ids des absents

  @ApiProperty({ example: ['auth_id_3'] })
  @IsArray()
  presences: string[]; // auth_ids des présents
}

export class RepondreContactDto {
  @ApiProperty({ example: 'Réponse à votre message' })
  @IsString()
  @IsNotEmpty()
  titre: string;

  @ApiProperty({ example: 'Bonjour, nous avons résolu le problème...' })
  @IsString()
  @IsNotEmpty()
  description: string;
}