import { Module } from '@nestjs/common';
import { AuthServiceDeScolariteService } from './auth-service_de_scolarite.service';
import { AuthServiceDeScolariteController } from './auth-service_de_scolarite.controller';

@Module({
  controllers: [AuthServiceDeScolariteController],
  providers: [AuthServiceDeScolariteService],
})
export class AuthServiceDeScolariteModule {}
