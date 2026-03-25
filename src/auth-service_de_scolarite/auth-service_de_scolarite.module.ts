import { Module } from '@nestjs/common';
import { AuthServiceDeScolariteService } from './auth-service_de_scolarite.service';
import { AuthServiceDeScolariteController } from './auth-service_de_scolarite.controller';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { PrismaService } from '../prisma.service';
import { EnseignantService } from '../auth-prof/auth-prof.service';
import { AuthService } from '../auth-student/auth.service';
import { SupabaseScolariteGuard } from './auth/service-supabase.guard';

@Module({
  controllers: [AuthServiceDeScolariteController],
  providers: [AuthServiceDeScolariteService,SupabaseService,SupabaseScolariteGuard, PrismaService, EnseignantService, AuthService],
})
export class AuthServiceDeScolariteModule {}
