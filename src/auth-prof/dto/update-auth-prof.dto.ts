import { PartialType } from '@nestjs/swagger';
import { CreateAuthProfDto } from './create-auth-prof.dto';

export class UpdateAuthProfDto extends PartialType(CreateAuthProfDto) {}
