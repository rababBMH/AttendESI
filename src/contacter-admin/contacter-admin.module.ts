import { Module } from '@nestjs/common';
import { ContacterAdminService } from './contacter-admin.service';
import { ContacterAdminController } from './contacter-admin.controller';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [ContacterAdminController],
  providers: [ContacterAdminService,SupabaseService,PrismaService],
})
export class ContacterAdminModule {}
