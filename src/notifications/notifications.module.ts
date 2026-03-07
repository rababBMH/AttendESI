import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService, SupabaseService,PrismaService],
})
export class NotificationsModule {}
