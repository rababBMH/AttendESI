import { PartialType } from '@nestjs/swagger';
import { CreateContacterAdminDto } from './create-contacter-admin.dto';

export class UpdateContacterAdminDto extends PartialType(CreateContacterAdminDto) {}
