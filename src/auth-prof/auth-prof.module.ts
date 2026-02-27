import { Module } from '@nestjs/common';
import { EnseignantService } from './auth-prof.service';
import { AuthProfController } from './auth-prof.controller';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { AuthService } from '../auth-student/auth.service';

@Module({
  controllers: [AuthProfController],
  providers: [EnseignantService,SupabaseService, PrismaService, AuthService],
})
export class AuthProfModule {}
