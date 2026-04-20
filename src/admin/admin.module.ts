import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController, AdminControllerEnseignants, AdminControllerEtudiants, AdminControllerScolarite,AdminControllerEmploi,AdminControllerExclusion,AdminControllerProfil,AdminControllerNotification, AdminControllerSearch} from './admin.controller';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';

@Module({
  controllers: [AdminController,AdminControllerEtudiants,AdminControllerEnseignants,AdminControllerScolarite,AdminControllerEmploi,AdminControllerExclusion,AdminControllerProfil,AdminControllerNotification,AdminControllerSearch],
  providers: [AdminService, PrismaService,SupabaseService],
})
export class AdminModule {}
