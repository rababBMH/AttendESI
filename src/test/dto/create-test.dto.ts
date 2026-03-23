import { ApiProperty } from '@nestjs/swagger';

export class CreateTestDto {
  @ApiProperty({ example: 'Test TP Machine Learning' })
  titre: string;

  @ApiProperty({ example: '2CS' })
  niveau: string;

  @ApiProperty({ example: 'IASD', required: false })
  specialite?: string;

  @ApiProperty({ example: 1, required: false })
  groupe?: number;

  @ApiProperty({ example: 1 })
  matiereId: number;

  @ApiProperty({ example: '2026-03-25' })
  date: string;

  @ApiProperty({ example: '08:30' })
  heureDebut: string;

  @ApiProperty({ example: '10:30' })
  heureFin: string;

  @ApiProperty({ example: 'prof_auth_id_123' })
  profId: string;
}
