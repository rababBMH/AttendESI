import { Module } from '@nestjs/common';
import { AuthProfService } from './auth-prof.service';
import { AuthProfController } from './auth-prof.controller';

@Module({
  controllers: [AuthProfController],
  providers: [AuthProfService],
})
export class AuthProfModule {}
