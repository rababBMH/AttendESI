import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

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
  @ApiProperty({ example: 5, description: 'ID de la matière' })
  @IsNumber()
  matiereId: number;

  @ApiProperty({ example: '2026-03-30T00:00:00.000Z', description: 'Date de l\'absence' })
  @IsString()
  dateStr: string;

  @ApiProperty({ example: '2CS', description: 'Le niveau (Situation dans la DB)' })
  @IsString()
  @IsNotEmpty()
  niveau: string; // سنستخدم هذا لملء حقل situation في Prisma

  @ApiProperty({ example: 'ISI', description: 'La spécialité' })
  @IsString()
  specialite: string;

  @ApiProperty({ example: 2, description: 'Numéro du groupe' })
  @IsNumber()
  groupe: number;

  @ApiProperty({ example: '08:30', description: 'Heure de début de la séance (format HH:MM)' })
  @IsString()
  @IsNotEmpty()
  heureDebut: string;

  @ApiProperty({ 
    type: [String], 
    example: ["86f2911a-5e60-4e44-b89e-3b7165378c60"],
    description: 'Liste des UUID des étudiants absents' 
  })
  @IsArray()
  absents: string[];

  @ApiProperty({ 
    type: [String], 
    example: ["2ef07e44-134e-4c63-93ff-9685c786144d"],
    description: 'Liste des UUID des étudiants présents' 
  })
  @IsArray()
  presents: string[];

}

export class GenererQrDto {
  @ApiProperty({ example: 5, description: 'ID de la matière' })
  @IsNumber()
  matiereId: number;

  @ApiProperty({ example: 2, description: 'Numéro du groupe' })
  @IsNumber()
  groupe: number;

  @ApiProperty({ example: '2CS', description: 'Le niveau (Situation dans la DB)' })
  @IsString()
  niveau: string;

  @ApiProperty({ example: 'ISI', description: 'La spécialité' })
  @IsString()
  specialite: string | null;

  @ApiProperty({ example: 'uuid-abc-123', description: 'ID du professeur' })
  @IsString()
  profAuthId: string;

  @ApiProperty({ example: '08:30', description: 'Heure de début de la séance (format HH:MM)' })
  @IsString()
  @IsNotEmpty()
  heureDebut: string;

  @ApiProperty({ example: 48.8566, description: 'Latitude du professeur' })
  @IsNumber()
  profLat: number;

  @ApiProperty({ example: 2.3522, description: 'Longitude du professeur' })
  @IsNumber()
  profLng: number;
}

export class ScannerQrDto {
  @ApiProperty({ example: 5, description: 'ID de la séance' })
  @IsNumber()
  seanceId: number;

  @ApiProperty({ example: 'uuid-abc-123', description: 'ID de l\'étudiant' })
  @IsString()
  studentAuthId: string;

  @ApiProperty({ example: 48.8566, description: 'Latitude de l\'étudiant' })
  @IsNumber()
  studentLat: number;

  @ApiProperty({ example: 2.3522, description: 'Longitude de l\'étudiant' })
  @IsNumber()
  studentLng: number;
}