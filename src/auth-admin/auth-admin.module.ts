import { Module } from '@nestjs/common';
import { AuthAdminService } from './auth-admin.service';
import { AuthAdminController } from './auth-admin.controller';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { PrismaService } from '../prisma.service';
import { EnseignantService } from '../auth-prof/auth-prof.service';
import { AuthService } from '../auth-student/auth.service';

@Module({
  controllers: [AuthAdminController],
  providers: [AuthAdminService,SupabaseService, PrismaService,EnseignantService, AuthService],
})
export class AuthAdminModule {}
