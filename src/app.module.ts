import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth-student/auth.module';
import { ConfigModule } from '@nestjs/config';
import { SupabaseService } from './auth-student/auth/supabase/supabase.service';
import { AuthProfModule } from './auth-prof/auth-prof.module';
@Module({
  imports: [AuthModule, ConfigModule.forRoot({
    isGlobal: true,
  }), AuthProfModule],
  controllers: [AppController],
  providers: [AppService,SupabaseService],
})
export class AppModule {}
