// src/emploi-du-temps/dto/emploi.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export enum JourSemaine {
  DIMANCHE = 'Dimanche', LUNDI = 'Lundi', MARDI = 'Mardi',
  MERCREDI = 'Mercredi', JEUDI = 'Jeudi', VENDREDI = 'Vendredi', SAMEDI = 'Samedi',
}

export enum TypeSeance {
  NORMAL = 'Normal', EXAMEN = 'Examen', REMPLACEMENT = 'Remplacement',
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateEmploiDto {
  @ApiProperty({ enum: JourSemaine }) @IsEnum(JourSemaine)
  jour: JourSemaine;

  @ApiProperty({ example: '09:00' }) @Matches(TIME)
  heure_debut: string;

  @ApiProperty({ example: '11:00' }) @Matches(TIME)
  heure_fin: string;

  @ApiProperty() @IsInt()
  id_matiere: number;

  @ApiProperty() @IsInt()
  id_prof: number;

  @ApiProperty() @IsString() @IsNotEmpty()
  salle: string;

  @ApiProperty({ enum: TypeSeance }) @IsEnum(TypeSeance)
  type_seance: TypeSeance;

  @ApiProperty() @IsInt()
  groupe: number;
}

export class UpdateEmploiDto {
  @ApiPropertyOptional({ enum: JourSemaine }) @IsOptional() @IsEnum(JourSemaine)
  jour?: JourSemaine;

  @ApiPropertyOptional() @IsOptional() @Matches(TIME)
  heure_debut?: string;

  @ApiPropertyOptional() @IsOptional() @Matches(TIME)
  heure_fin?: string;

  @ApiPropertyOptional() @IsOptional() @IsInt()
  id_matiere?: number;

  @ApiPropertyOptional() @IsOptional() @IsInt()
  id_prof?: number;

  @ApiPropertyOptional() @IsOptional() @IsString()
  salle?: string;

  @ApiPropertyOptional({ enum: TypeSeance }) @IsOptional() @IsEnum(TypeSeance)
  type_seance?: TypeSeance;
}