import { Module } from '@nestjs/common';
import { JustificatifsService, SupabaseServiceJ } from './justificatifs.service';
import { JustificatifsController } from './justificatifs.controller';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
@Module({
  controllers: [JustificatifsController],
  providers: [JustificatifsService, SupabaseService, PrismaService, SupabaseServiceJ],
})
export class JustificatifsModule {}
