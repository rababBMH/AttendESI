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
