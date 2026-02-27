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
@Module({
  imports: [AuthModule, ConfigModule.forRoot({
    isGlobal: true,
  }), AuthProfModule, AuthServiceDeScolariteModule, AuthAdminModule],
  controllers: [AppController],
  providers: [AppService,SupabaseService,PrismaService],
})
export class AppModule {}
