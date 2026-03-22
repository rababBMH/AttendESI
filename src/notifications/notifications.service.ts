import { Injectable } from '@nestjs/common';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { PrismaService } from '../prisma.service'
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService, private supabase: SupabaseService) {}

  // notifications.service.ts

async getSenderName(authId: string): Promise<string> {
  
  if (!authId) {
    console.warn("⚠️ Warning: authId is undefined. Using default sender.");
    return "Administration ESI-SBA";
  }

 
  const prof = await this.prisma.professeur.findUnique({
    where: { 
      auth_id: authId 
    },
    select: { nom: true, prenom: true }
  });

  if (prof) return `${prof.prenom} ${prof.nom}`;

  
  const admin = await this.prisma.admin.findUnique({
    where: { auth_id: authId }
  });

  return admin?.nom || "Administration ESI-SBA";
}

// notifications.service.ts
async getHistory(studentAuthId: string) {

  const student = await this.prisma.etudiant.findUnique({
    where: { auth_id: studentAuthId },
    select: { situation: true, groupe: true }
  });

  // 2. جلب الإشعارات التي تنطبق على هذا الطالب
  return await this.prisma.notification.findMany({
    where: {
      OR: [
        { isGlobal: true }, // الإشعارات العامة (Global)
        { targetStudentId: studentAuthId },  // الإشعارات الفردية الموجهة له بالاسم
        { 
          // الإشعارات الموجهة لمستواه ومجموعته
          AND: [
            { targetSituation: student?.situation || undefined },
            { 
              OR: [
                { targetGroup: student?.groupe || undefined },
                { targetGroup: null } // إذا كان الإشعار للمستوى كله بدون تحديد مجموعة
              ]
            }
          ]
        }
      ]
    },
    orderBy: { createdAt: 'desc' } // الأحدث أولاً
  });
}

async getNotificationHistory(prof_id: string) {
  // جلب الإشعارات المستلمة
  const received = await this.prisma.notification.findMany({
    where: { auth_sender: prof_id },
    orderBy: { createdAt: 'desc' },
  });

  
  const sent = await this.prisma.notification.findMany({
    where: { auth_sender: prof_id }, 
    orderBy: { createdAt: 'desc' },
  });

  return { received, sent };
}
}
