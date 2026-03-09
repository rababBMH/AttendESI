import { Module } from '@nestjs/common';
import { EmploiService } from './emploi.service';
import { EmploiController } from './emploi.controller';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [EmploiController],
  providers: [EmploiService, SupabaseService,PrismaService],
})
export class EmploiModule {}
