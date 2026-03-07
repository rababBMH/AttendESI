import { PartialType } from '@nestjs/swagger';
import { CreateGetProfileDto } from './create-get-profile.dto';

export class UpdateGetProfileDto extends PartialType(CreateGetProfileDto) {}
