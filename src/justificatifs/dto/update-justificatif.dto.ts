import { PartialType } from '@nestjs/swagger';
import { CreateJustificatifDto } from './create-justificatif.dto';

export class UpdateJustificatifDto extends PartialType(CreateJustificatifDto) {}
