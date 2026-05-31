import { Injectable, NotFoundException } from '@nestjs/common';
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

async getHistory(studentAuthId: string) {
  // 1. جلب بيانات الطالب الحالية (المستوى والمجموعة)
  const student = await this.prisma.etudiant.findUnique({
    where: { auth_id: studentAuthId },
    select: { 
      situation: true, 
      groupe: true // تأكدي من استخدام معرف المجموعة (ID)
    }
  });

  if (!student) throw new NotFoundException("Étudiant non trouvé");

  // 2. جلب الإشعارات المتعددة الأبعاد (Global, Level, Group, Individual)
  return await this.prisma.notification.findMany({
    where: {
      OR: [
        // أ. الإشعارات العامة لكل مستخدمي التطبيق
        { isGlobal: true }, 

        // ب. إشعارات التعويض الموجهة لشخصه (عن طريق مصفوفة الطلاب)
        { targetStudentId: { has: studentAuthId } },

        // ج. الإشعارات الموجهة للمستوى الدراسي الخاص به
        {
          AND: [
            { targetSituation: student.situation },
            {
              OR: [
                // إذا كانت مجموعة الطالب موجودة ضمن مصفوفة المجموعات المستهدفة
                { targetGroup: { has: student.groupe } },
                // إذا كان التنبيه للمستوى كاملاً (بدون تحديد مجموعات)
                { targetGroup: { isEmpty: true } }
              ]
            }
          ]
        }
      ]
    },
    orderBy: { createdAt: 'desc' }
  });
}
async getProfessorNotifications(profAuthId: string) {
  // البحث فقط في عمود targetStudentId عن المعرف الخاص بالأستاذ
  const notifications = await this.prisma.notification.findMany({
    where: {
      targetStudentId: {
        has: profAuthId // Prisma "has" يتحقق من وجود العنصر داخل المصفوفة
      }
    },
    orderBy: {
      createdAt: 'desc' // ترتيب التنبيهات من الأحدث إلى الأقدم
    },
  });

  // تنسيق البيانات لتناسب واجهة العرض في Flutter
  return notifications.map(notif => ({
    id: notif.id,
    title: notif.title,
    content: notif.content,
    sender: "Administration",
    date: notif.createdAt,
    
  }));
}

async getScolariteNotifications(ScolariteAuthId: string) {
  // البحث فقط في عمود targetStudentId عن المعرف الخاص بالأستاذ
  const notifications = await this.prisma.notification.findMany({
    where: {
      targetStudentId: {
        has: ScolariteAuthId // Prisma "has" يتحقق من وجود العنصر داخل المصفوفة
      }
    },
    orderBy: {
      createdAt: 'desc' // ترتيب التنبيهات من الأحدث إلى الأقدم
    },
  });

  // تنسيق البيانات لتناسب واجهة العرض في Flutter
  return notifications.map(notif => ({
    id: notif.id,
    title: notif.title,
    content: notif.content,
    sender: "Administration",
    date: notif.createdAt,
    
  }));
}
}
