import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt, IsOptional, IsString } from 'class-validator';

export class CreateTestDto {
  @ApiProperty({ example: 'Test TP Machine Learning' })
  titre: string;

  @ApiProperty({ example: '2CS' })
  niveau: string;

  @ApiProperty({ example: 'IASD', required: false })
  specialite?: string;

  @ApiProperty({ 
    example:[1,2], // مثال يوضح مصفوفة في Swagger
    required: false, 
    type: [Number], // تحديد النوع كمصفوفة أرقام للتوثيق
    description: 'Liste des IDs des groupes concernés' 
  })
  @IsOptional()
  @IsArray() // التأكد من أن القيمة القادمة مصفوفة
  @IsInt({ each: true }) // التأكد من أن كل عنصر داخل المصفوفة هو رقم صحيح
  groupe: number[]; // تغيير النوع من number إلى number[]
   
  @IsOptional()
  @IsArray() // التأكد من أن القيمة القادمة مصفوفة
  @IsString({ each: true }) // التأكد من أن كل عنصر داخل المصفوفة هو رقم صحيح
  targetStudentIds: string[]; // تغيير النوع من number إلى number[]


  @ApiProperty({ example: 1 })
  matiereId: number;

  @ApiProperty({ example: '2026-03-25' })
  date: string;

  @ApiProperty({ example: '08:30' })
  heureDebut: string;

  @ApiProperty({ example: '10:30' })
  heureFin: string;

  @ApiProperty({ example:"Test Normale" })
  type: string;

  @ApiProperty({example:"TP08"})
  salle: string;
}
