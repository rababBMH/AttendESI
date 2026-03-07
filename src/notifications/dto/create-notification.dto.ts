import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class CreateNotificationDto {
   @ApiProperty({
           example: 'Examen finale',
           description: 'Titre de la notification'
    })
   @IsNotEmpty()
  title: string;

  @ApiProperty({
           example: 'Vous avez un examen final le 15 juin.',
           description: 'Contenu de la notification'
    })
   @IsNotEmpty()
  content: string;
  @ApiProperty({
           example: '123',
           description: 'ID de l\'étudiant cible'
    })
   target_student_id?: string;

  @ApiProperty({
           example: 1,
           description: 'Groupe cible'
    })
   target_group?: number;

  @ApiProperty({
           example: 'situation1',
           description: 'Situation cible'
    })
   target_situation?: string;

  @ApiProperty({
           example: true,
           description: 'Indique si la notification est globale'
    })
   is_global?: boolean;
}
