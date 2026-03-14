import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateAbsenceDto, FiltreAbsenceDto } from './dto/create-absence.dto';

@Injectable()
export class AbsenceService {
  constructor(private prisma: PrismaService) {}

  // ─── Accueil : taux absence par matière ───────────────────────────────────
  async getAccueil(authId: string) {
  // 1. جلب بيانات الطالب الأساسية مع مستواه الدراسي وتخصصه
  const student = await this.prisma.etudiant.findUnique({
    where: { auth_id: authId },
    select: { 
      nom: true, 
      prenom: true, 
      groupe: true, 
      situation: true,    // مهم لجلب المواد
      specialite: true    // مهم لجلب المواد
    },
  });

  if (!student) throw new NotFoundException('Étudiant non trouvé');

  // 2. تنسيق التاريخ
  const today = new Date();
  const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const mois = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const dateFormatted = `${jours[today.getDay()]}, ${today.getDate()} ${mois[today.getMonth()]}`;

  // 3. جلب جميع المواد التي يجب أن يدرسها هذا الطالب (حسب الوضعية والتخصص)
const allMatieres = await this.prisma.matiere.findMany({
  where: {
    situation: student.situation,
    OR: [
      {
        specialite: {
          // 'has' تبحث عما إذا كان تخصص الطالب موجوداً داخل مصفوفة تخصصات المادة
          has: student.specialite 
        }
      },
      {
        specialite: {
          // إذا كانت مصفوفة التخصصات فارغة، فهذا يعني أنها مادة عامة للكل
          isEmpty: true 
        }
      },
      {
        specialite: {
          equals: [] // خيار إضافي في حال كانت مخزنة كمصفوفة فارغة
        }
      }
    ]
  }
});
  // 4. جلب الغيابات والتبريرات الخاصة بالطالب
  const [absences, justificatifs] = await Promise.all([
    this.prisma.absence.findMany({ where: { 
      authId: {
        has: authId // نستخدم 'has' لأن authId مصفوفة String[] في السكيما
      } 
    } }),
    this.prisma.justificatif.findMany({ where: { studentAuthId: authId, status: 'Valide' } })
  ]);

  // 5. حساب الإحصائيات لكل مادة (سواء غاب فيها الطالب أم لا)
  const taux_absence_par_module = allMatieres.map((matiere) => {
    // تصفية الغيابات والتبريرات الخاصة بهذه المادة تحديداً
    const absencesMatiere = absences.filter((a) => a.matiereId === matiere.id);
    const justifiesMatiere = justificatifs.filter((j) => j.matiere === matiere.nom_matiere);

    const totalAbsences = absencesMatiere.length;
    const absencesJustifiees = justifiesMatiere.length;
    
    // استخدام عدد الحصص الكلي للمادة (عدد الساعات أو قيمة افتراضية)
    const totalSeancesMatiere = matiere.nombre_exclus || 15; 

    const tauxTotal = Math.round((totalAbsences / totalSeancesMatiere) * 100);
    const tauxJustifie = Math.round((absencesJustifiees / totalSeancesMatiere) * 100);

    return {
      matiere: matiere.nom_matiere,
      total_absences: totalAbsences,
      absences_justifiees: absencesJustifiees,
      taux_total: tauxTotal,       
      taux_justifie: tauxJustifie, 
      critique: totalAbsences >= Math.ceil(totalSeancesMatiere * 0.25), // تنبيه عند الوصول لـ 25%
    };
  });

  return {
    etudiant: {
      nom: student.nom,
      prenom: student.prenom,
      groupe: student.groupe,
    },
    date_aujourdhui: dateFormatted,
    taux_absence_par_module,
  };
}
     
  // async findMyAbsences(authId: string) {
  //   return this.prisma.absence.findMany({
  //     where: { authId },
  //     include: { matiere: true },
  //     orderBy: { dateAbsence: 'desc' },
  //   });
  // }

  // ════════════════════════════════════════════
  // PROFESSEUR
  // ════════════════════════════════════════════

async getNiveaux(profAuthId: string) {
  // 1. جلب المواد التي يدرسها الأستاذ مع اختيار الحقلين
  const matieres = await this.prisma.matiere.findMany({
    where: {
      professors_auth_ids: {
        has: profAuthId, 
      },
    },
    select: {
      situation: true,
      specialite: true, // هذه مصفوفة String[]
    },
  });

  // 2. تجميع كل القيم في مصفوفة واحدة
  const results: string[] = [];

  matieres.forEach(m => {
    // إضافة الـ situation إذا لم تكن فارغة
    if (m.situation) results.push(m.situation);
    
    // إضافة محتويات مصفوفة الـ specialite
    if (m.specialite && m.specialite.length > 0) {
      results.push(...m.specialite);
    }
  });

  // 3. حذف التكرار والقيم الفارغة باستخدام Set
  const uniqueNiveaux = [...new Set(results)].filter(val => val && val.trim() !== "");

  console.log('Niveaux/Spécialités uniques pour le prof:', uniqueNiveaux);
  return uniqueNiveaux;
}
async getGroupesByNiveau(niveau: string, specialite: string | null) {
  const niveauDecoded = decodeURIComponent(niveau).trim();
  const specialiteDecoded = specialite ? decodeURIComponent(specialite).trim() : null;

  console.log(`Recherche groupes pour Niveau: ${niveauDecoded}, Spécialité: ${specialiteDecoded}`);

  const groupes = await this.prisma.etudiant.findMany({
    where: {
      // 1. مطابقة المستوى الدراسي (Situation)
      situation: {
        equals: niveauDecoded,
        mode: 'insensitive',
      },
      // 2. مطابقة التخصص: 
      // إذا كان هناك تخصص، نبحث عنه. إذا لم يوجد (null)، نبحث عن الطلاب بدون تخصص.
      specialite: specialiteDecoded 
        ? { equals: specialiteDecoded, mode: 'insensitive' } 
        : { equals: null }, 
    },
    select: {
      groupe: true,
    },
    distinct: ['groupe'],
    orderBy: {
      groupe: 'asc',
    },
  });

  const result = groupes.map((e) => e.groupe).filter((g) => g !== null);
  
  console.log('Groupes uniques trouvés :', result);
  return result;
}
// ─── Prof : matières par groupe ───────────────────────────────────────────
async getMatieresByNiveauGroupAndProf(
  niveau: string, 
  specialite: string | null, 
  groupe: string, 
  profAuthId: string
) {
  const niveauDecoded = decodeURIComponent(niveau).trim();
  const specialiteDecoded = specialite ? decodeURIComponent(specialite).trim() : null;

  return await this.prisma.matiere.findMany({
    where: {
      professors_auth_ids: { has: profAuthId },
      situation: { equals: niveauDecoded, mode: 'insensitive' },
      
      ...(specialiteDecoded 
        ? { specialite: { has: specialiteDecoded } } 
        : { 
            // تصحيح الخطأ: البحث عن مصفوفة فارغة أو null
            OR: [
              { specialite: { equals: [] } }, 
              { specialite: { equals: null } }
            ] 
          }
      ),
      emploisDuTemps: {
        some: {
          groupe: { equals: groupe },
        }
      }
    },
    select: { id: true, nom_matiere: true },
    distinct: ['id'],
    orderBy: { nom_matiere: 'asc' },
  });
}
  async getEtudiantsAppel(niveau: string, specialite: string | null, groupe: number) {
  // تنظيف البيانات القادمة
  const niveauDecoded = decodeURIComponent(niveau).trim();
  const specialiteDecoded = specialite ? decodeURIComponent(specialite).trim() : null;

  return this.prisma.etudiant.findMany({
    where: {
      // 1. يجب أن يتطابق المستوى الدراسي (مثلاً: 1CS)
      situation: {
        equals: niveauDecoded,
        mode: 'insensitive',
      },
      // 2. يجب أن يتطابق التخصص (مثلاً: ISIL) أو يكون null في حالة الجذع المشترك
      specialite: specialiteDecoded 
        ? { equals: specialiteDecoded, mode: 'insensitive' } 
        : { equals: null }, // أو { in: [null, ""] } حسب طريقة تخزينك للبيانات
      
      // 3. يجب أن يتطابق رقم المجموعة (مثلاً: 1)
      groupe: groupe,
    },
    select: {
      id: true,
      nom: true,
      prenom: true,
      auth_id: true,
      specialite: true,
      situation: true,
      groupe: true,
    },
    orderBy: [
      { nom: 'asc' },
      { prenom: 'asc' }
    ],
  });
}
  // src/absence/absence.service.ts

async marquerAbsences(matiereId: number, dateStr: string, absentsAuthIds: string[]) {
  const dateAbsence = new Date(dateStr);

  return await this.prisma.$transaction(async (tx) => {
    // 1. حذف الغيابات القديمة
    await tx.absence.deleteMany({
      where: {
        matiereId: matiereId,
        dateAbsence: dateAbsence, 
      }
    });

    // 2. تحضير السجلات الجديدة
    if (absentsAuthIds && absentsAuthIds.length > 0) {
      const records = absentsAuthIds.map(id => ({
        matiereId: matiereId,
        dateAbsence: dateAbsence,
        // التعديل الجوهري: نضع المعرف داخل مصفوفة [id] ليتوافق مع النوع string[]
        authId: [id] 
      }));

      // 3. إدخال الغيابات الجديدة
      return await tx.absence.createMany({
        data: records,
        skipDuplicates: true
      });
    }

    return { count: 0 };
  });
}
  async getEtudiantsAvecStatistiques(niveau: string, specialite: string | null, groupe: number, matiereId: number) {
  const niveauDecoded = decodeURIComponent(niveau).trim();
  const specialiteDecoded = specialite ? decodeURIComponent(specialite).trim() : null;

  // 1. جلب قائمة الطلاب للمستوى والتخصص والمجموعة المحددة
  const etudiants = await this.prisma.etudiant.findMany({
    where: {
      situation: { equals: niveauDecoded, mode: 'insensitive' },
      specialite: specialiteDecoded ? { equals: specialiteDecoded, mode: 'insensitive' } : { equals: null },
      groupe: groupe,
    },
    include: {
      // جلب الغيابات الخاصة بهذه المادة فقط لكل طالب
      absences: {
        where: { matiereId: matiereId }
      }
    },
    orderBy: [{ nom: 'asc' }],
  });

  // 2. جلب اسم المادة لاستخدامه في مقارنة التبريرات (كما في كود Accueil الخاص بكِ)
  const matiere = await this.prisma.matiere.findUnique({
    where: { id: matiereId },
    select: { nom_matiere: true }
  });

  // 3. جلب كافة التبريرات المقبولة لطلاب هذا القسم
  const justificatifs = await this.prisma.justificatif.findMany({
    where: {
      status: 'Valide',
      matiere: matiere?.nom_matiere
    }
  });

  // 4. معالجة البيانات لحساب الإحصائيات
  return etudiants.map(etudiant => {
    const studentAbsences = etudiant.absences || [];
    const totalAbsences = studentAbsences.length;

    // حساب الغيابات المبررة:
    // نقارن كل غياب للطالب مع قائمة التبريرات بناءً على authId والتاريخ واسم المادة
    const absencesJustifiees = studentAbsences.filter(absence => {
      return justificatifs.some(j => 
        j.studentAuthId === etudiant.auth_id && 
        new Date(j.dateAbsence).toDateString() === new Date(absence.dateAbsence).toDateString()
      );
    }).length;

    return {
      auth_id: etudiant.auth_id,
      nom_complet: `${etudiant.nom} ${etudiant.prenom}`,
      totalAbsences: totalAbsences,
      absencesJustifiees: absencesJustifiees,
    };
  });
}
  async modifierAbsence(id: number, dto: Partial<CreateAbsenceDto>) {
    const a = await this.prisma.absence.findUnique({ where: { id } });
    if (!a) throw new NotFoundException('Absence introuvable');

    return this.prisma.absence.update({
      where: { id },
      data: {
        ...(dto.matiereId && { matiereId: dto.matiereId }),
        ...(dto.dateAbsence && { dateAbsence: new Date(dto.dateAbsence) }),
      },
    });
  }
}