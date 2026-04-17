import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth-student/auth.module';
import { ConfigModule } from '@nestjs/config';
import { SupabaseService } from './auth-student/auth/supabase/supabase.service';
import { AuthProfModule } from './auth-prof/auth-prof.module';
import { AuthServiceDeScolariteModule } from './auth-service_de_scolarite/auth-service_de_scolarite.module';
import { AuthAdminModule } from './auth-admin/auth-admin.module';
import { PrismaService } from './prisma.service';
import { GetProfileModule } from './get-profile/get-profile.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ContacterAdminModule } from './contacter-admin/contacter-admin.module';
import { JustificatifsModule } from './justificatifs/justificatifs.module';
import { EmploiModule } from './emploi/emploi.module';
import { AbsenceModule } from './absence/absence.module';
import { TestModule } from './test/test.module';
import { ScolariteFunctionModule } from './scolarite-function/scolarite-function.module';
import { AdminModule } from './admin/admin.module';
@Module({
  imports: [AuthModule,ConfigModule.forRoot({
    isGlobal: true,
  }), AuthProfModule,ScolariteFunctionModule, AuthServiceDeScolariteModule, AuthAdminModule, GetProfileModule, NotificationsModule, ContacterAdminModule, JustificatifsModule, EmploiModule, AbsenceModule, TestModule, AdminModule],
  controllers: [AppController],
  providers: [AppService,SupabaseService,PrismaService],
})
export class AppModule {}
