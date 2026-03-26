import { Module } from '@nestjs/common';
import { ScolariteFunctionService } from './scolarite-function.service';
import { ScolariteFunctionController } from './scolarite-function.controller';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';

@Module({
  controllers: [ScolariteFunctionController],
  providers: [ScolariteFunctionService,SupabaseService,PrismaService],
})
export class ScolariteFunctionModule {}
