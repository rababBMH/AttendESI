import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateAbsenceDto {
  @ApiProperty() @IsInt()
  matiereId: number;

  @ApiProperty({ required: false })
  @IsOptional() @IsString()
  dateAbsence?: string;

  @ApiProperty() @IsString() @IsNotEmpty()
  authId: string;
}

export class FiltreAbsenceDto {
  @ApiProperty() niveau: string;
  @ApiProperty() groupe: string;
  @ApiProperty() matiereId: number;
  @ApiProperty() dateAbsence: string;
}

export class MarquerAbsencesBody {
  @ApiProperty()
  filtre: FiltreAbsenceDto;

  @ApiProperty()
  absences: { authId: string; present: boolean }[];
}
export class ModifierAppelDto {
  @ApiProperty({ example: 5 })
  matiereId: number;

  @ApiProperty({ example: '2026-03-15' })
  dateStr: string;

  @ApiProperty({ example: '2CS' })
  niveau: string;

  @ApiProperty({ example: 'ISI' })
  specialite: string;

  @ApiProperty({ example: 2 })
  groupe: number;

  @ApiProperty({ 
    type: [String], 
    example: ['auth_id_1', 'auth_id_2'],
    description: 'قائمة معرفات الطلاب الغائبين' 
  })
  absents: string[];

  @ApiProperty({ 
    type: [String], 
    example: ['auth_id_3', 'auth_id_4'],
    description: 'قائمة معرفات الطلاب الحاضرين' 
  })
  presents: string[];
}