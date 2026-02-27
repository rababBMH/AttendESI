import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { SupabaseService } from './auth-student/auth/supabase/supabase.service';

@Injectable()
export class AppService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly supabase: SupabaseService,
  ) {}

  async onModuleInit() {
    console.log('🚀 Checking for unsynced users across all tables...');
    await this.syncAll();
  }

  private isValidUUID(uuid: string): boolean {
    const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return regex.test(uuid);
  }

 // app.service.ts

async syncAll() {
  try {
    // تأكدي أن الأسماء هنا تطابق أسماء الـ Models في schema.prisma بدقة
    await this.syncTable('etudiant', 'student');
    await this.syncTable('professeur', 'teacher'); // أو 'Professeur' حسب تسميتك
    await this.syncTable('admin', 'admin');
    await this.syncTable('serviceScolarite', 'admin_scolarite');

    console.log('✅ Master Sync process finished.');
  } catch (error) {
    console.error('❌ Master Sync failed:', error);
  }
}

private async syncTable(modelName: string, role: string) {
  // تحويل اسم الموديل ليتوافق مع Prisma (مثلاً Etudiant -> etudiant)
  const prismaModel = modelName.charAt(0).toLowerCase() + modelName.slice(1);
  const model = this.prisma[prismaModel];
  
  if (!model) return;

  const records = await model.findMany();

  for (const record of records) {
    // إذا كان الـ ID الحالي ليس UUID (يعني لم يتم مزامنته بعد)
    if (!this.isValidUUID(record.id)) {
      console.log(`🔄 Syncing ${role}: ${record.email}...`);

      // 1. التأكد من وجود المستخدم في Supabase أو إنشاؤه
      const { data, error } = await this.supabase.client.auth.admin.createUser({
        email: record.email,
        password: record.password || 'Temp123456!',
        email_confirm: true,
        user_metadata: { role: role }
      });

      let userId = data?.user?.id;

      if (error && error.message.includes('already been registered')) {
        const { data: userList } = await this.supabase.client.auth.admin.listUsers();
        const existingUser = userList.users.find(u => u.email === record.email);
        userId = existingUser?.id;
      }

      // 2. تحديث الـ ID في قاعدة البيانات باستخدام Raw SQL
      if (userId) {
        try {
          // نستخدم الـ email كمرجع ثابت للتحديث
          // ملاحظة: تأكدي أن اسم الجدول في قاعدة البيانات هو "Etudiant" (حساس لحالة الأحرف)
          await this.prisma.$executeRawUnsafe(
            `UPDATE "${modelName}" SET id = $1 WHERE email = $2`,
            userId,
            record.email
          );
          
          console.log(`✅ Successfully linked ID for: ${record.email}`);
        } catch (dbError) {
          console.error(`❌ SQL Update failed for ${record.email}:`, dbError);
        }
      }
    }
  }
}
}