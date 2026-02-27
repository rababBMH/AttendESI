import { PartialType } from '@nestjs/swagger';
import { CreateAuthServiceDeScolariteDto } from './create-auth-service_de_scolarite.dto';

export class UpdateAuthServiceDeScolariteDto extends PartialType(CreateAuthServiceDeScolariteDto) {}
