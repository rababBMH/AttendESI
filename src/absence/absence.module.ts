import { Module } from '@nestjs/common';
import { AbsenceService } from './absence.service';
import { AbsenceController } from './absence.controller';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';

@Module({
  controllers: [AbsenceController],
  providers: [AbsenceService, PrismaService,SupabaseService],
})
export class AbsenceModule {}
