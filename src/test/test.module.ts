import { Module } from '@nestjs/common';
import { TestService } from './test.service';
import { TestController } from './test.controller';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
@Module({
  controllers: [TestController],
  providers: [TestService,PrismaService,SupabaseService],
})
export class TestModule {}
