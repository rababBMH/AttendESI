import { PartialType } from '@nestjs/swagger';
import { CreateScolariteFunctionDto } from './create-scolarite-function.dto';

export class UpdateScolariteFunctionDto extends PartialType(CreateScolariteFunctionDto) {}
