import { Module } from '@nestjs/common';
import { GetProfileService } from './get-profile.service';
import { GetProfileController } from './get-profile.controller';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [GetProfileController],
  providers: [GetProfileService, SupabaseService, PrismaService],
})
export class GetProfileModule {}
