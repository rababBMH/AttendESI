import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateJustificatifDto } from './dto/create-justificatif.dto';
import { UpdateJustificatifDto } from './dto/update-justificatif.dto';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PrismaService } from '../prisma.service'
@Injectable()
export class SupabaseServiceJ {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
  }

  async uploadFile(file: Express.Multer.File, bucket: string): Promise<string> {
    const fileExt = file.originalname.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `justificatifs/${fileName}`;

    const { data, error } = await this.supabase.storage
      .from(bucket)
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false
      });

    if (error) throw new Error(`Supabase upload error: ${error.message}`);
    const { data: urlData } = this.supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  }
}

@Injectable()
export class JustificatifsService {
  private supabase: SupabaseClient;

  constructor(private prisma: PrismaService) {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_KEY
    );
  }


  async uploadFileToStorage(file: Express.Multer.File, bucket: string): Promise<string> {
    const fileExt = file.originalname.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `justificatifs/${fileName}`;

    const { error } = await this.supabase.storage
      .from(bucket)
      .upload(filePath, file.buffer, { contentType: file.mimetype });

    if (error) throw new Error(`Supabase upload error: ${error.message}`);

    const { data: urlData } = this.supabase.storage.from(bucket).getPublicUrl(filePath);
    return urlData.publicUrl;
  }

  
  async submitJustificatif(dto: any, fileUrl: string, authId: string) {
  let finalMatiereIds: number[] = [];

  // معالجة matiereIds القادمة من FormData
  if (dto.matiereIds) {
    if (Array.isArray(dto.matiereIds)) {
      // إذا كانت مصفوفة (مثلاً من Swagger)
      finalMatiereIds = dto.matiereIds.map(id => parseInt(id, 10)).filter(id => !isNaN(id));
    } else if (typeof dto.matiereIds === 'string') {
      // إذا كانت نصاً مفصولاً بفاصلة "1,2,3"
      finalMatiereIds = dto.matiereIds.split(',').map(id => parseInt(id.trim(), 10)).filter(id => !isNaN(id));
    } else {
      // إذا كانت قيمة واحدة فقط
      const singleId = parseInt(dto.matiereIds, 10);
      if (!isNaN(singleId)) finalMatiereIds = [singleId];
    }
  }

  // التأكد من وجود معرفات مواد قبل الحفظ
  if (finalMatiereIds.length === 0) {
    throw new Error("Aucun identifiant de matière valide n'a été fourni (matiereIds est vide ou NaN).");
  }

  return await this.prisma.justificatif.create({
    data: {
      matiereIds: finalMatiereIds, // الآن القيمة مضمونة أنها مصفوفة أرقام
      dateAbsenceDebut: new Date(dto.dateAbsenceDebut),
      dateAbsenceFin: new Date(dto.dateAbsenceFin),
      typeJustification: dto.typeJustification,
      raison: dto.raison,
      status: "En Attente",
      fileUrl: fileUrl,
      studentAuthId: authId,
    },
  });
}

  // src/justificatifs/justificatifs.service.ts


// src/justificatifs/justificatifs.service.ts

async updateJustificatif(id: number, dto: any, authId: string, fileUrl: string) {
  // 1. التحقق من الملكية
  const justificatif = await this.prisma.justificatif.findFirst({
    where: { id, studentAuthId: authId }, 
  });

  if (!justificatif) {
    throw new NotFoundException('Justificatif non trouvé ou accès non autorisé');
  }

  // 2. معالجة آمنة لـ matiereIds (تحويل من String/Array إلى Number[])
  let finalIds: number[] = [];
  if (dto.matiereIds) {
    const rawIds = Array.isArray(dto.matiereIds) ? dto.matiereIds : [dto.matiereIds];
    finalIds = rawIds.map(id => parseInt(id, 10)).filter(id => !isNaN(id));
  }

  // 3. التحديث في القاعدة
  return await this.prisma.justificatif.update({
    where: { id }, 
    data: {
      matiereIds: finalIds.length > 0 ? finalIds : justificatif.matiereIds,
      raison: dto.raison,
      typeJustification: dto.typeJustification, 
      dateAbsenceDebut: dto.dateAbsenceDebut ? new Date(dto.dateAbsenceDebut) : justificatif.dateAbsenceDebut,
      dateAbsenceFin: dto.dateAbsenceFin ? new Date(dto.dateAbsenceFin) : justificatif.dateAbsenceFin,
      status: "En Attente", // إعادة الحالة للانتظار عند التعديل
      fileUrl: fileUrl
    },
  });
}


async deleteJustificatif(id: number, authId: string) {
  const justificatif = await this.prisma.justificatif.findFirst({
    where: { id, studentAuthId: authId },
  });

  if (!justificatif) {
    throw new Error('Impossible de supprimer : justificatif introuvable');
  }

  return await this.prisma.justificatif.delete({
    where: { id },
  });
}

// src/justificatifs/justificatifs.service.ts

async findByStudent(authId: string) {
  // 1. جلب التبريرات الخاصة بالطالب من قاعدة البيانات
  const justificatifs = await this.prisma.justificatif.findMany({
    where: { studentAuthId: authId },
    orderBy: { createdAt: 'desc' },
  });

  // 2. استخراج جميع IDs المواد الفريدة الموجودة في كل التبريرات
  const allMatiereIds = [...new Set(justificatifs.flatMap(j => j.matiereIds))];

  // 3. جلب بيانات المواد (ID والاسم) من جدول Matiere
  const matieres = await this.prisma.matiere.findMany({
    where: { id: { in: allMatiereIds } },
    select: { id: true, nom_matiere: true }
  });

  // تحويل المواد إلى Map للوصول السريع إليها باستخدام الـ ID
  const matiereMap = new Map(matieres.map(m => [m.id, m.nom_matiere]));

  // 4. دمج البيانات وإعادة هيكلتها لتشمل تفاصيل المواد
  return justificatifs.map(j => ({
    id: j.id,
    dateAbsenceDebut: j.dateAbsenceDebut,
    dateAbsenceFin: j.dateAbsenceFin,
    typeJustification: j.typeJustification,
    raison: j.raison,
    status: j.status,
    createdAt: j.createdAt,
    commentaire: j.commentaire,
    fileUrl: j.fileUrl,
    // هنا قمنا بإضافة مصفوفة تحتوي على كائنات (Object) تشمل الـ ID والاسم
    detailsMatieres: j.matiereIds.map(id => ({
      id: id,
      nom: matiereMap.get(id) || `Matière inconnue (${id})`
    }))
  }));
}


async getMatieresBySituation(studentId: string) {
  const student = await this.prisma.etudiant.findUnique({
    where: { auth_id: studentId },
    select: { situation: true, specialite: true }
  });

  if (!student) throw new NotFoundException('Étudiant non trouvé');

  return await this.prisma.matiere.findMany({
    where: {
      situation: student.situation,
      OR: [
        { specialite: { has: student.specialite } }, 
        { specialite: { isEmpty: true } } 
      ]
    },
    orderBy: { nom_matiere: "asc" }
  });
}
}