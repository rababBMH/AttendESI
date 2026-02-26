import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SupabaseService } from './auth/supabase/supabase.service';
import { PrismaService } from '../prisma.service';


@Module({
  controllers: [AuthController],
  providers: [AuthService, SupabaseService, PrismaService],
})
export class AuthModule {}
