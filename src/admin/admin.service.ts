import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateAdminDto, CreateEtudiantDto, CreateProfDto, CreateScolariteDto, UpdateScolariteDto } from './dto/create-admin.dto';
import * as XLSX from 'xlsx';
import { PrismaService } from '../prisma.service';
import { User } from '@supabase/supabase-js';
import { createClient ,SupabaseClient} from '@supabase/supabase-js';
import { group } from 'node:console';
import { firebaseAdmin } from '../config/firebase.config';
import { auth } from 'firebase-admin';
const supabaseAdmin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
@Injectable()
export class AdminService {
  private supabaseAdmin: SupabaseClient;

  constructor(private prisma: PrismaService) {
    this.supabaseAdmin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  }

async getAbsencesByModules(niveau: string, specialite: string | null) {
  const last7Days = new Date();
  last7Days.setDate(last7Days.getDate() - 7);
  last7Days.setHours(0, 0, 0, 0);

  const modules = await this.prisma.matiere.findMany({
    where: {
      situation: niveau,
      specialite: specialite ? { has: specialite } : undefined,
    },
    include: {
      absences: {
        where: {
          dateAbsence: { gte: last7Days },
          typeSeance: "Séance normal",
        },
      },
    },
  });

  const totalStudentsInCohort = await this.prisma.etudiant.count({
    where: { situation: niveau, specialite: specialite }
  });

  const results = await Promise.all(modules.map(async (m) => {
    const excludedCount = await this.prisma.exclusionRecord.count({
      where: { matiereId: m.id, status: "EXCLU" }
    });

    const activeStudents = totalStudentsInCohort - excludedCount;

    // --- التصحيح هنا ---
    // بدلاً من عدد السجلات الكلي، نحسب عدد الحصص الفريدة (Distinct) 
    // لكل مجموعة. إذا كانت كل مجموعة تدرس حصة واحدة، نأخذ المتوسط أو الحد الأقصى.
    
    const groups = [...new Set(m.absences.map(a => a.groupe))];
    const sessionsPerGroup = groups.length > 0 ? m.absences.length / groups.length : 0;

    // إجمالي الفرص = عدد الطلاب النشطين * متوسط عدد الحصص للطالب الواحد
    const totalAttendanceOpportunities = activeStudents * sessionsPerGroup;

    const totalAbsences = m.absences.reduce((sum, rec) => sum + (rec.absences?.length || 0), 0);

    let percentage = 0;
    if (totalAttendanceOpportunities > 0 && totalAbsences <= totalAttendanceOpportunities) {
      percentage = (totalAbsences / totalAttendanceOpportunities) * 100;
    } else if (totalAbsences > totalAttendanceOpportunities && totalAttendanceOpportunities > 0) {
       // حماية في حال وجود بيانات غريبة: النسبة لا تتجاوز 100%
       percentage = 100;
    }

    return {
      module: m.nom_matiere,
      percentage: parseFloat(percentage.toFixed(2)),
      activeStudents: activeStudents 
    };
  }));

  return results;
}
    // 1. دالة جلب المستويات المتاحة (1CPI, 2CPI, 1CS...)
  async getAvailableNiveaux() {
    const niveaus = await this.prisma.matiere.findMany({
      distinct: ['situation'],
      select: { situation: true },
    });
    // تحويل المصفوفة من [{situation: '1CPI'}] إلى ['1CPI']
    return niveaus.map(n => n.situation);
  }

 
  async getAvailableSpecialites() {
   
    const matieres = await this.prisma.matiere.findMany({
      select: { specialite: true },
    });

   
    const allSpecs = matieres.flatMap(m => m.specialite);
    const uniqueSpecs = [...new Set(allSpecs)];
    
    return uniqueSpecs.filter(spec => spec !== null);
  }
async getDashboardData(niveau: string = '1CPI', specialite: string | null = null) {
  // --- 1. إعداد التواريخ بدقة متناهية (بداية ونهاية اليوم وأمس) ---
  const now = new Date();
  
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  const yesterdayEnd = new Date(todayEnd);
  yesterdayEnd.setDate(yesterdayEnd.getDate() - 1);

  const formattedDate = todayStart.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // --- 2. جلب البيانات الإجمالية للمدرسة كلها (Global) لبطاقات الـ Dashboard ---
  const [absTodayRecs, absYesterdayRecs, totalChronic, allMatieresGlobal, allApprovedJustifsGlobal, allExcludedRecordsGlobal] = await Promise.all([
    // غيابات اليوم (لكل المدرسة)
    this.prisma.absence.findMany({
      where: { dateAbsence: { gte: todayStart, lte: todayEnd }, typeSeance: "Séance normal" },
      select: { absences: true }
    }),
    // غيابات أمس (لكل المدرسة)
    this.prisma.absence.findMany({
      where: { dateAbsence: { gte: yesterdayStart, lte: yesterdayEnd }, typeSeance: "Séance normal" },
      select: { absences: true }
    }),
    // إجمالي الأمراض المزمنة (لكل المدرسة)
    this.prisma.etudiant.count({ where: { maladeCr: true } }),
    
    // 🌟 جلب كاااافة المواد في المدرسة دون تصفية بالمستوى لحساب الإقصاء الشامل
    this.prisma.matiere.findMany({
      include: { absences: { where: { typeSeance: "Séance normal" } } },
    }),
    // 🌟 جلب كافة التبريرات المقبولة في المدرسة
    this.prisma.justificatif.findMany({
      where: { status: 'ACCEPTE' }
    }),
    // 🌟 جلب كافة سجلات الإقصاء المؤكدة في المدرسة
    this.prisma.exclusionRecord.findMany({
      where: { status: "EXCLU" },
      select: { studentAuthId: true, matiereId: true }
    })
  ]);

  // --- 3. حساب أرقام الـ Trend ونسب التغير الإجمالية للمدرسة ---
  const countToday = absTodayRecs.reduce((sum, r) => sum + (r.absences?.length || 0), 0);
  const countYesterday = absYesterdayRecs.reduce((sum, r) => sum + (r.absences?.length || 0), 0);

  let trendPercentage = "0%";
  let isUp = countToday >= countYesterday;

  if (countToday === 0 && countYesterday === 0) {
    trendPercentage = "0%";
    isUp = false;
  } else if (countToday === 0 && countYesterday > 0) {
    trendPercentage = "100%"; 
    isUp = false; 
  } else if (countYesterday > 0) {
    const diff = Math.abs(countToday - countYesterday);
    const rawPercentage = Math.round((diff / countYesterday) * 100);
    trendPercentage = `${rawPercentage}%`;
  } else if (countToday > 0 && countYesterday === 0) {
    trendPercentage = "100%";
    isUp = true;
  }

  // --- 4. حساب الطلاب المقتربين من الإقصاء (ن - 1) للمدرسة كلها (Global) ---
  let nearExclusionCount = 0;

  // بناء خريطة الاستبعاد الشاملة للمدرسة
  const excludedMap = new Set(allExcludedRecordsGlobal.map(e => `${e.studentAuthId}_${e.matiereId}`));

  for (const m of allMatieresGlobal) {
    const studentAbsenceMap: Record<string, number> = {};
    const mJustifs = allApprovedJustifsGlobal.filter(j => j.matiereIds.includes(m.id));

    m.absences.forEach((rec) => {
      const timeAbsence = new Date(rec.dateAbsence).getTime();

      rec.absences.forEach((studentId) => {
        if (!excludedMap.has(`${studentId}_${m.id}`)) {
          
          const hasValidJustification = mJustifs.some(j => {
            const startJustif = new Date(j.dateAbsenceDebut).getTime();
            const endJustif = new Date(j.dateAbsenceFin).getTime();
            return j.studentAuthId === studentId && timeAbsence >= startJustif && timeAbsence <= endJustif;
          });

          if (m.Methode_calcule || !hasValidJustification) {
            studentAbsenceMap[studentId] = (studentAbsenceMap[studentId] || 0) + 1;
          }
        }
      });
    });

    Object.values(studentAbsenceMap).forEach((count) => {
      if (count >= m.nombre_exclus - 1 && count < m.nombre_exclus) {
        nearExclusionCount++;
      }
    });
  }

  // --- 5. حساب معدل الغياب الكلي للمدرسة ---
  const allAttendanceRecords = await this.prisma.absence.findMany({
    where: { typeSeance: "Séance normal" },
    select: { absences: true, presences: true }
  });

  let totalAbsencesCount = 0;
  let totalPresencesCount = 0;

  allAttendanceRecords.forEach(rec => {
    totalAbsencesCount += rec.absences?.length || 0;
    totalPresencesCount += rec.presences?.length || 0;
  });

  const totalCheckIns = totalAbsencesCount + totalPresencesCount;
  let globalRate = "0.0%";

  if (totalCheckIns > 0) {
    globalRate = ((totalAbsencesCount / totalCheckIns) * 100).toFixed(1) + "%";
  }

  // --- 6. 🌟 الجزء الوحيد المصفى: جلب بيانات المخطط البياني حسب الـ niveau والـ specialite ---
  const chartData = await this.getAbsencesByModules(niveau, specialite);

  // --- 7. تصدير النتيجة المنسقة ---
  return {
    stats: {
      currentDate: formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1),
      absencesToday: countToday,
      absencesTrend: {
        percentage: trendPercentage,
        isUp: isUp,
      },
      chronicDiseases: totalChronic,
      procheExclusion: nearExclusionCount, // 🔥 سيعيد الآن 2 (لأن الحساب شامل للمدرسة)
      globalRate: globalRate,
    },
    chart: chartData, // مصفى ديناميكياً حسب الـ Dropdowns في Flutter
  };
}
  async getOrderedStudents() {
  const students = await this.prisma.etudiant.findMany({
    orderBy: [
      { situation: 'asc' }, // الترتيب حسب المستوى (1CPI, 2CPI...)
      { nom: 'asc' },       // ثم الترتيب حسب اللقب أبجدياً
    ],
    select: {
      nom: true,
      prenom: true,
      email: true,
      situation: true,
      specialite: true,
      groupe: true,
      matricule: true,
      auth_id: true,
      maladeCr: true,
      date_naissance: true,
      willaya_naiss: true,
      
    },
  });

  // دمج الاسم واللقب في حقل واحد "fullName" كما في طلبك
  return students.map((s) => ({
    nom: s.nom,
    prenom: s.prenom,
    fullName: `${s.nom} ${s.prenom}`, // دمج الاسم واللقب
    email: s.email,
    niveau: s.situation,
    specialite: s.specialite || '-', // وضع "-" إذا كان التخصص فارغاً (مثل سنوات CPI)
    groupe: s.groupe,
    matricule: s.matricule,
    authId: s.auth_id,
    maladieCr: s.maladeCr,
    date_naissance: s.date_naissance,
    willaya_naiss: s.willaya_naiss,
    
  }));
}

async archiveStudent(authId: string) {
  return await this.prisma.$transaction(async (tx) => {
    // 1. البحث عن الطالب قبل حذفه
    const student = await tx.etudiant.findUnique({
      where: { auth_id: authId },
    });

    if (!student) throw new Error("Étudiant non trouvé");

    // 2. إنشاؤه في جدول الأرشيف
    const archived = await tx.archive.create({
      data: {
        nom: student.nom,
        prenom: student.prenom,
        email: student.email,
        matricule: student.matricule,
        situation: student.situation,
        specialite: student.specialite,
        groupe: student.groupe,
        dateArchived: new Date(),
        authId: student.auth_id,
        maladeCr: student.maladeCr,
        date_naissance: student.date_naissance,
        willaya_naiss: student.willaya_naiss,
        commune: student.commune,
      },
    });

    // 3. حذفه من جدول الطلاب النشطين
    await tx.etudiant.delete({
      where: { auth_id: authId },
    });

    return archived;
  });
}
async getArchivedList() {
  const archives = await this.prisma.archive.findMany({
    orderBy: { dateArchived: 'desc' }, // الأحدث أرشفة أولاً
  });

  return archives.map(a => ({
    authId: a.authId,
    nom:a.nom,
    prenom:a.prenom,
    fullName: `${a.nom} ${a.prenom}`,
    niveau:a.situation,
    matricule: a.matricule,
    email: a.email,
    specialite: a.specialite,
    groupe: a.groupe,
    maladieCr: a.maladeCr,
    date_naissance:a.date_naissance,
    willaya_naiss: a.willaya_naiss,     
    //archiveDate: a.dateArchived.toLocaleDateString('fr-FR'),
  }));
}

  async restoreStudent(authId: string) {
  return await this.prisma.$transaction(async (tx) => {
    // 1. البحث عن الطالب في الأرشيف
    const archivedStudent = await tx.archive.findUnique({
      where: { authId: authId },
    });

    if (!archivedStudent) {
      throw new Error("Étudiant non trouvé dans l'archive");
    }

    // 2. إعادة إنشائه في جدول الطلاب (etudiant)
    // داخل دالة restoreStudent في admin.service.ts
const restored = await tx.etudiant.create({
  data: {
    nom: archivedStudent.nom,
    prenom: archivedStudent.prenom,
    email: archivedStudent.email,
    matricule: archivedStudent.matricule,
    situation: archivedStudent.situation,
    specialite: archivedStudent.specialite,
    groupe: archivedStudent.groupe ,
    maladeCr: archivedStudent.maladeCr || false,
    role: "ETUDIANT", // قيمة افتراضية
    section: archivedStudent.section || "A", 
    willaya_naiss: archivedStudent.willaya_naiss || "Unknown",
    commune: archivedStudent.commune || "Unknown",
    date_naissance: archivedStudent.date_naissance || new Date(),
    auth_id: archivedStudent.authId, 
  },
});

    // 3. حذفه نهائياً من جدول الأرشيف
    await tx.archive.delete({
      where: { authId: authId },
    });

    return restored;
  });
}
async updateEtudiantWithPassword(authId: string, updateData: any) {
  // 1. تحديث كلمة المرور في Supabase Auth (إذا تم إدخالها)


  // 2. تحديث بقية البيانات في جدول etudiant (Prisma)
  return await this.prisma.etudiant.update({
    where: { auth_id: authId },
    data: {
      nom: updateData.nom,
      prenom: updateData.prenom,
      email: updateData.email,
      situation: updateData.niveau,
      specialite: updateData.specialite,
      groupe: updateData.groupe,
      matricule: updateData.matricule,
      maladeCr: updateData.maladeCr,
      date_naissance:updateData.dateNaissance,
      willaya_naiss:updateData.willayaNaiss
    }
  });
}

async updateEtudiantArchivees(authId: string, updateData: any) {
  // 1. تحديث كلمة المرور في Supabase Auth (إذا تم إدخالها)
  if (updateData.password) {
    await supabaseAdmin.auth.admin.updateUserById(
      authId,
      { password: updateData.password }
    );
  }

  // 2. تحديث بقية البيانات في جدول etudiant (Prisma)
  return await this.prisma.archive.update({
    where: { authId: authId },
    data: {
      nom: updateData.nom,
      prenom: updateData.prenom,
      email: updateData.email,
      situation: updateData.niveau,
      specialite: updateData.specialite,
      groupe: updateData.groupe,
      matricule: updateData.matricule,
      maladeCr: updateData.maladeCr,
      date_naissance:updateData.dateNaissance,
      willaya_naiss:updateData.willayaNaiss
    }
  });
}
async createEtudiant(data: CreateEtudiantDto) {
  return await this.prisma.$transaction(async (tx) => {
    // 1. إنشاء المستخدم في Supabase Auth
    const { data: authUser, error: authError } = await this.supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true, // تفعيل الحساب تلقائياً
      user_metadata: { role: 'ETUDIANT' }
    });

    if (authError) throw new Error(`Erreur Supabase: ${authError.message}`);

    // 2. إنشاء سجل الطالب في Prisma باستخدام الـ id القادم من Supabase
    const student = await tx.etudiant.create({
      data: {
        auth_id: authUser.user.id, // الربط بين النظامين
        nom: data.nom,
        prenom: data.prenom,
        email: data.email,
        matricule: data.matricule,
        situation: data.niveau,
        specialite: data.specialite,
        groupe: data.groupe ,
        maladeCr: data.maladeCr || false,
        willaya_naiss: data.willayaNaiss || "Unknown",
        date_naissance: data.dateNaissance ? new Date(data.dateNaissance) : new Date(),
        etablissement: "ESI-SBA",
        commune: "Unknown",
        role: 'ETUDIANT',
        section:  'A',
      },
    });

    return student;
  });
}
async getAllEnseignantsWithModules() {
  // 1. جلب جميع الأساتذة مرتبين أبجدياً
  const enseignants = await this.prisma.professeur.findMany({
    orderBy: { nom: 'asc' }
  });

  // 2. لكل أستاذ، نبحث عن المواد ونستخرجها كمصفوفة نصوص
  const results = await Promise.all(
    enseignants.map(async (prof) => {
      const matieres = await this.prisma.matiere.findMany({
        where: {
          professors_auth_ids: {
            has: prof.auth_id,
          },
        },
        select: { nom_matiere: true },
      });

      return {
        ...prof,
        fullname: `${prof.nom} ${prof.prenom}`,
        // 🌟 إرجاعها كمصفوفة نصوص مباشرة [ "Module1", "Module2" ]
        modules: matieres.map((m) => m.nom_matiere), 
      };
    }),
  );

  return results;
}
async getEnseignantsArchivesWithModules() {
  try {
    // 1. جلب جميع الأساتذة من جدول الأرشيف
    const archives = await this.prisma.archiveEnseignant.findMany({
      orderBy: {
        dateArchived: 'desc',
      },
    });

    // 2. لكل أستاذ مؤرشف، نبحث عن المواد المرتبطة بـ auth_id الخاص به
    const results = await Promise.all(
      archives.map(async (archivedProf) => {
        let modulesList = []; 

        if (archivedProf.auth_id) {
          const matieres = await this.prisma.matiere.findMany({
            where: {
              professors_auth_ids: {
                has: archivedProf.auth_id,
              },
            },
            select: { nom_matiere: true },
          });

          modulesList = matieres.map((m) => m.nom_matiere); 
        }

        return {
          ...archivedProf,
          fullname: `${archivedProf.nom} ${archivedProf.prenom}`,
          modules: modulesList,
        };
      }),
    );

    // ✅ الحل الصحيح: استخدام .map() لتفكيك كل عنصر داخل المصفوفة وحذف dateArchived منه
    return results.map(({ dateArchived, ...rest }) => ({
  ...rest,
  fcmToken: null,
  role: "PROF"
}));

  } catch (error) {
    throw new Error(
      "Erreur lors de la récupération des archives enseignants avec modules: " + error
    );
  }
}

async archiveEnseignant(auth_id: string) {
  return await this.prisma.$transaction(async (tx) => {
    // 1. Récupérer les données de l'enseignant actif
    const enseignant = await tx.professeur.findUnique({
      where: { auth_id: auth_id },
    });

    if (!enseignant) {
      throw new Error("Enseignant non trouvé");
    }

    // 2. Créer l'entrée dans la table ArchiveEnseignant
    await tx.archiveEnseignant.create({
      data: {
        auth_id: enseignant.auth_id,
        nom: enseignant.nom,
        prenom: enseignant.prenom,
        email: enseignant.email,
        date_naissance: enseignant.date_naissance,
        description: enseignant.description,
        willaya_naiss: enseignant.willaya_naiss,
        dateArchived: new Date(),
      },
    });

    // 3. Supprimer l'enseignant de la table principale
    // Note : Prisma gérera les erreurs si l'enseignant est lié à d'autres records (Foreign Keys)
    return await tx.professeur.delete({
      where: { auth_id: auth_id },
    });
  });
}
async restoreEnseignant(auth_id: string) {
  return await this.prisma.$transaction(async (tx) => {
    // 1. البحث عن الأستاذ في جدول الأرشيف
    const archivedProf = await tx.archiveEnseignant.findUnique({
      where: { auth_id: auth_id },
    });

    if (!archivedProf) {
      throw new Error("Enseignant non trouvé dans l'archive");
    }

    // 2. إعادة إنشائه في جدول الأساتذة (enseignant)
    const restored = await tx.professeur.create({
      data: {
        auth_id: archivedProf.auth_id,
        nom: archivedProf.nom,
        prenom: archivedProf.prenom,
        email: archivedProf.email,
        date_naissance: archivedProf.date_naissance,
        willaya_naiss: archivedProf.willaya_naiss,
        description: archivedProf.description,
        role: "PROF", // قيمة افتراضية
      },
    });

    // 3. حذفه نهائياً من جدول الأرشيف
    await tx.archiveEnseignant.delete({
      where: { auth_id: archivedProf.auth_id },
    });

    return restored;
  });
}

async createProf(data: CreateProfDto) {
  return await this.prisma.$transaction(async (tx) => {
    
    // 1. إنشاء المستخدم في سحابة Supabase Auth الإدارية
    const { data: authUser, error: authError } = await this.supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { role: 'PROF' }
    });

    if (authError) {
      throw new BadRequestException(`Erreur Supabase: ${authError.message}`);
    }

    const authId = authUser.user.id;

    // 2. إنشاء سجل الأستاذ الأصيل في جدول الـ professeur عبر Prisma
    const prof = await tx.professeur.create({
      data: {
        auth_id: authId,
        nom: data.nom,
        prenom: data.prenom,
        email: data.email,
        willaya_naiss: data.willayaNaiss,
        date_naissance: new Date(data.dateNaissance),
        role: 'PROF',
        description: data.description,
      },
    });

    // 3. الربط التلقائي في مصفوفات جدول المواد (Matiere)
    // نقوم بالبحث عن المواد الممررة في قائمة الـ modules ودفع الـ authId داخل مصفوفتها
    if (data.modules && data.modules.length > 0) {
      await tx.matiere.updateMany({
        where: {
          nom_matiere: { in: data.modules } // المقارنة بأسماء المواد المستهدفة
        },
        data: {
          professors_auth_ids: {
            push: authId // 🌟 دفع المعرف الفريد للأستاذ الجديد داخل المصفوفة الحالية بأمان
          }
        }
      });
    }

    // إرجاع كائن الأستاذ الجديد لتستقبله واجهة الـ Flutter بنجاح (Status 201)
    return prof;
  });
}
async updateProfArchivees(authId: string, updateData: any) {
  return await this.prisma.$transaction(async (tx) => {
    
    // 1. تحديث البيانات الشخصية للأستاذ في جدول الأرشيف
    const profMisAJour = await tx.archiveEnseignant.update({
      where: { auth_id: authId }, // تأكدي إن كان الحقل في قاعدة بياناتك auth_id أو authId
      data: {
        nom: updateData.nom,
        prenom: updateData.prenom,
        email: updateData.email,
        description: updateData.description,
        date_naissance: updateData.date_naissance ? new Date(updateData.date_naissance) : undefined,
        willaya_naiss: updateData.willaya_naiss,
      }
    });

    // متغير للاحتفاظ بقائمة المواد التي ستُرجع إلى Flutter
    let modulesResult: string[] = [];

    // 2. تحديث الربط في جدول المواد (Matiere) إذا تم إرسال قائمة المواد الجديدة
    if (updateData.modules) {
      
      // أ) إزالة معرف الأستاذ (authId) من جميع المواد التي كان مرتبطاً بها سابقاً
      const matieresActuelles = await tx.matiere.findMany({
        where: { professors_auth_ids: { has: authId } }
      });

      for (const matiere of matieresActuelles) {
        await tx.matiere.update({
          where: { id: matiere.id },
          data: {
            professors_auth_ids: {
              set: matiere.professors_auth_ids.filter(id => id !== authId)
            }
          }
        });
      }

      // ب) ربط الأستاذ بالمواد الجديدة المرسلة من واجهة المستخدم
      const nouvellesMatieres = await tx.matiere.findMany({
        where: {
          nom_matiere: { in: updateData.modules }
        }
      });

      for (const matiere of nouvellesMatieres) {
        await tx.matiere.update({
          where: { id: matiere.id },
          data: {
            professors_auth_ids: {
              push: authId
            }
          }
        });
      }

      // بما أنه تم التحديث، المواد المسترجعة هي المواد الجديدة نفسها
      modulesResult = updateData.modules;

    } else {
      // 🌟 الحالة المضافة: إذا لم يتم إرسال حقل modules للتحديث، نجلب المواد الحالية للأستاذ من قاعدة البيانات
      const matieresAnciennes = await tx.matiere.findMany({
        where: { professors_auth_ids: { has: authId } },
        select: { nom_matiere: true }
      });
      
      // استخراج أسماء المواد القديمة كمصفوفة نصوص
      modulesResult = matieresAnciennes.map(m => m.nom_matiere);
    }

    // 3. تفكيك الكائن لاستخراج dateArchived والاحتفاظ ببقية الحقول
    const { dateArchived, ...profData } = profMisAJour;

    // 4. إرجاع الكائن النظيف والكامل وتجنب المصفوفة الفارغة الخاطئة
    return {
      ...profData,
      role: "PROF",
      fullname: `${profData.nom} ${profData.prenom}`,
      modules: modulesResult, // 🌟 إرجاع المواد المحدثة أو القديمة بدقة حسب الحالة
      fcmToken: null
    };
  });
}
async updateProfWithPassword(authId: string, updateData: any) {
  return await this.prisma.$transaction(async (tx) => {
    
    // 1. تحديث البيانات الشخصية للأستاذ النشط في جدول professeur
    const profMisAJour = await tx.professeur.update({
      where: { auth_id: authId },
      data: {
        nom: updateData.nom,
        prenom: updateData.prenom,
        email: updateData.email,
        description: updateData.description,
        date_naissance: updateData.date_naissance ? new Date(updateData.date_naissance) : undefined,
        willaya_naiss: updateData.willaya_naiss,
      }
    });

    // متغير مرن للاحتفاظ بقائمة المواد الصحيحة لإرجاعها
    let modulesResult: string[] = [];

    // 2. تحديث الربط في جدول المواد (Matiere) إذا تم إرسال قائمة المواد الجديدة
    if (updateData.modules) {
      
      // أ) إزالة معرف الأستاذ (authId) من جميع المواد التي كان مرتبطاً بها سابقاً
      const matieresActuelles = await tx.matiere.findMany({
        where: { professors_auth_ids: { has: authId } }
      });

      for (const matiere of matieresActuelles) {
        await tx.matiere.update({
          where: { id: matiere.id },
          data: {
            professors_auth_ids: {
              set: matiere.professors_auth_ids.filter(id => id !== authId)
            }
          }
        });
      }

      // ب) ربط الأستاذ بالمواد الجديدة المرسلة من واجهة المستخدم
      const nouvellesMatieres = await tx.matiere.findMany({
        where: {
          nom_matiere: { in: updateData.modules }
        }
      });

      for (const matiere of nouvellesMatieres) {
        await tx.matiere.update({
          where: { id: matiere.id },
          data: {
            professors_auth_ids: {
              push: authId
            }
          }
        });
      }

      // في حال تم التحديث، النتيجة هي المواد الجديدة الممررة
      modulesResult = updateData.modules;

    } else {
      // 🌟 تأمين الحالة: إذا لم يرسل المستخدم حقل الـ modules، نجلب المواد الحالية للأستاذ من الـ DB
      const matieresAnciennes = await tx.matiere.findMany({
        where: { professors_auth_ids: { has: authId } },
        select: { nom_matiere: true }
      });
      
      // تحويل النتيجة إلى مصفوفة نصوص
      modulesResult = matieresAnciennes.map(m => m.nom_matiere);
    }

    // 3. إرجاع السجل الكامل والمحدث بأمان متوافق مع كائنات Flutter
    return {
      ...profMisAJour,
      fullname: `${profMisAJour.nom} ${profMisAJour.prenom}`,
      modules: modulesResult // 🌟 إرجاع المواد المحدثة أو القديمة بدقة دون تصفير
    };
  });
}
async getAllScolariteMembers() {
  try {
    return await this.prisma.serviceScolarite.findMany({
      select: {
        auth_id: true,
        nom: true,
        prenom: true,
        email: true,
        cycle_responsable: true, 
      },
      orderBy: {
        nom: 'asc',
      },
    });
  } catch (error) {
    throw new Error("Erreur lors de la récupération des membres de scolarité: " + error);
  }
}
async createScolarite(data: CreateScolariteDto) {
  const defaultNiveaux = {
    'preparatoire': ['1CPI', '2CPI'],
    'superieure': ['1CS', '2CS', '3CS']
  };

  const cycleKey = data.cycle.toLowerCase();

  // 1. البحث في جدول الأساتذة أولاً لأنكِ تريدين السماح للأستاذ بأن يكون مصلحة دراسة
  const existingProf: any = await this.prisma.professeur.findUnique({
    where: { email: data.email }
  });

  if (existingProf) {
    // 2. إذا وجدناه كأستاذ، نقوم بإنشاء سجل له في جدول مصلحة الدراسة بنفس الـ auth_id
    // هذا يجعله يملك حساباً واحداً في Supabase وسجلين مرتبطين في Prisma
    return await this.prisma.serviceScolarite.create({
      data: {
        auth_id: existingProf.auth_id,
        nom: existingProf.nom,
        prenom: existingProf.prenom,
        email: existingProf.email,
        role: 'ADMIN_SCOLARITE', // أو القيمة الرقمية التي تعتمدينها
        cycle_responsable: data.cycle,
        niveaux_autorises: defaultNiveaux[cycleKey],
      }
    });
  }

  // 3. إذا لم يكن أستاذاً، نتحقق هل هو موجود أصلاً في مصلحة الدراسة
  const existingScolarite = await this.prisma.serviceScolarite.findUnique({
    where: { email: data.email }
  });

  if (existingScolarite) {
    throw new Error('Cet utilisateur existe déjà dans le service scolarité');
  }

  // 4. إذا كان مستخدماً جديداً تماماً (ليس أستاذ وليس مصلحة دراسة)
  return await this.prisma.$transaction(async (tx: any) => {
    const { data: authUser, error: authError } = await this.supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { role: 'ADMIN_SCOLARITE' } 
    });

    if (authError) throw new Error(authError.message);

    return await tx.serviceScolarite.create({
      data: {
        auth_id: authUser.user.id,
        nom: data.nom,
        prenom: data.prenom,
        email: data.email,
        role: 'ADMIN_SCOLARITE',
        cycle_responsable: data.cycle,
        niveaux_autorises: defaultNiveaux[cycleKey],
      },
    });
  });
}

async updateScolarite(auth_id: string, updateData: UpdateScolariteDto) {
  const defaultNiveaux = {
    'preparatoire': ['1CPI', '2CPI'],
    'superieure': ['1CS', '2CS', '3CS']
  };

  // 1. استخراج البيانات وتحويلها لكائن عادي للتحكم فيه
  // نستخدم "Destructuring" مع "Rest operator"
  let { cycle, ...otherData } = updateData;
  let niveaux_autorises: string[] | undefined = undefined;

  // 2. إذا تم تغيير الدورة، نحدد المستويات الجديدة
  if (cycle) {
    const newCycle = cycle.toLowerCase();
    niveaux_autorises = defaultNiveaux[newCycle];
  }

  // 3. التحديث في Prisma
  return await this.prisma.serviceScolarite.update({
    where: { auth_id },
    data: {
      ...otherData, // بقية الحقول (nom, prenom, email...)
      ...(cycle && { cycle_responsable: cycle }), // تحديث الدورة إذا وجدت
      ...(niveaux_autorises && { niveaux_autorises }), // تحديث المستويات تلقائياً
    },
  });
}
// --- SUPPRIMER UN COMPTE SCOLARITÉ ---
async deleteScolarite(auth_id: string) {
  return await this.prisma.$transaction(async (tx) => {
    const member = await tx.serviceScolarite.findUnique({ where: { auth_id } });
    
    if (member?.auth_id) {
      // Suppression du compte d'authentification Supabase
      await this.supabaseAdmin.auth.admin.deleteUser(member.auth_id);
    }

    // Suppression des données locales
    return await tx.serviceScolarite.delete({ where: { auth_id } });
  });
}

async getEmploiRegroupe(niveau: string) {
  const seances = await this.prisma.emploi_du_temps.findMany({
    where: {
      situation: niveau ,
    },
    select: {
      id: true,
      jour: true,
      heureDebut: true,
      heureFin: true,
      salle: true,
      specialite: true,
      typeSeance: true,
      groupe: true,
      section: true,
      // نختار فقط الأسماء لتبسيط الاستجابة
      matiere: {
        select: { nom_matiere: true }
      },
      professeur: {
        select: { nom: true, prenom: true }
      }
    },
    orderBy: [
      { jour: 'asc' },
      { heureDebut: 'asc' },
    ],
  });

  // التجميع حسب اليوم (Grouping)
  return seances.reduce((acc, seance) => {
    const jour = seance.jour;
    
    // تنسيق البيانات لتكون بسيطة (فقط الأسماء)
    const formattedSeance = {
      id: seance.id,
      jour: seance.jour,
      section: seance.section || 'N/A',
      groupe: seance.groupe || 'N/A',
      heure: `${this.formatTime(seance.heureDebut)} - ${this.formatTime(seance.heureFin)}`,
      matiere: seance.matiere.nom_matiere,
      professeur: seance.professeur ? `${seance.professeur.nom} ${seance.professeur.prenom}` : 'N/A',
      salle: seance.salle,
      specialite: seance.specialite || 'Tronc Commun',
      type: seance.typeSeance
    };

    if (!acc[jour]) {
      acc[jour] = [];
    }
    acc[jour].push(formattedSeance);
    return acc;
  }, {});
}



async getExamensRegroupes(niveau: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 1. جلب الامتحانات القادمة والأساتذة
  const [examens, professeurs] = await Promise.all([
    this.prisma.examen.findMany({
      where: { 
        situation: niveau,
        type: 'EMD',
        date: { gte: today } // فلترة الامتحانات القادمة فقط
      },
      include: { matiere: { select: { nom_matiere: true } } },
      orderBy: [{ date: 'asc' }, { heureDebut: 'asc' }],
    }),
    this.prisma.professeur.findMany({
      select: { auth_id: true, nom: true, prenom: true }
    })
  ]);

  // 2. إذا انتهت الامتحانات، نرجع مصفوفة فارغة فوراً
  if (examens.length === 0) return [];

  const profMap: Record<string, string> = {};
  professeurs.forEach(p => {
    if (p.auth_id) profMap[p.auth_id] = `${p.nom} ${p.prenom}`;
  });

  // 3. تجميع البيانات وتنسيقها
  return examens.reduce((acc: Record<string, any[]>, examen) => {
    const dateKey = (examen.date.toISOString().split('T') as unknown) as string; 
    const formattedExamen = {
      matiere: examen.matiere.nom_matiere,
      horaire: `${this.formatTime(examen.heureDebut)} - ${this.formatTime(examen.heureFin)}`,
      salle: examen.salle,
      type: examen.type,
      specialite: examen.specialite || 'Tronc Commun',
      responsables: examen.responsables.map(id => profMap[id] || id),
      surveillants: examen.surveillances.map(id => profMap[id] || id)
    };

    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(formattedExamen);
    return acc;
  }, {} as Record<string, any[]>);
}
private formatTime(time: Date): string {
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC'
  }).format(time);
}

async getExamensRegroupesRemp(niveau: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [examens, professeurs] = await Promise.all([
    this.prisma.examen.findMany({
      where: { 
        situation: niveau,
        type: 'REMPLACEMENT',
        date: { gte: today } // فلترة الاستدراك القادم فقط
      },
      include: { matiere: { select: { nom_matiere: true } } },
      orderBy: [{ date: 'asc' }, { heureDebut: 'asc' }],
    }),
    this.prisma.professeur.findMany({
      select: { auth_id: true, nom: true, prenom: true }
    })
  ]);

  if (examens.length === 0) return [];

  const profMap: Record<string, string> = {};
  professeurs.forEach(p => {
    if (p.auth_id) profMap[p.auth_id] = `${p.nom} ${p.prenom}`;
  });

  return examens.reduce((acc: Record<string, any[]>, examen) => {
    const dateKey = (examen.date.toISOString().split('T') as unknown) as string; 
    const formattedExamen = {
      matiere: examen.matiere.nom_matiere,
      horaire: `${this.formatTime(examen.heureDebut)} - ${this.formatTime(examen.heureFin)}`,
      salle: examen.salle,
      type: examen.type,
      specialite: examen.specialite || 'Tronc Commun',
      responsables: examen.responsables.map(id => profMap[id] || id),
      surveillants: examen.surveillances.map(id => profMap[id] || id)
    };

    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(formattedExamen);
    return acc;
  }, {} as Record<string, any[]>);
}
async getEtudiantsEnAlerteExclusion() {
  // 1. Récupération des matières, justificatifs, décisions et profils des professeurs
  const [matieres, justificatifs, decisions, utilisateurs] = await Promise.all([
    this.prisma.matiere.findMany({
      select: { id: true, nom_matiere: true, nombre_exclus: true, Methode_calcule: true }
    }),
    this.prisma.justificatif.findMany({ where: { status: 'VALIDE' } }),
    this.prisma.exclusionRecord.findMany(),
    this.prisma.professeur.findMany({
      
      select: { auth_id: true, nom: true, prenom: true }
    })
  ]);

 
  const profMap: Record<string, string> = {};
  utilisateurs.forEach(u => {
    if (u.auth_id) profMap[u.auth_id] = `${u.nom} ${u.prenom}`;
  });

  const alertes = [];

  for (const matiere of matieres) {
    
    const seances = await this.prisma.absence.findMany({
      where: { matiereId: matiere.id },
      select: { absences: true, dateAbsence: true, profAuthId: true } 
    });

    const absenceCounter: Record<string, number> = {};
    const studentProfsMap: Record<string, Set<string>> = {}; 

    seances.forEach(seance => {
      seance.absences.forEach(authId => {
        const isJustified = justificatifs.some(j => 
          j.studentAuthId === authId && 
          j.matiereIds.includes(matiere.id) &&
          seance.dateAbsence >= j.dateAbsenceDebut && 
          seance.dateAbsence <= j.dateAbsenceFin
        );

        if (matiere.Methode_calcule || !isJustified) {
          absenceCounter[authId] = (absenceCounter[authId] || 0) + 1;
          
          
          if (seance.profAuthId) { 
            if (!studentProfsMap[authId]) {
              studentProfsMap[authId] = new Set<string>();
            }
            studentProfsMap[authId].add(seance.profAuthId); 
          }
        }
      });
    });

    for (const [authId, count] of Object.entries(absenceCounter)) {
      if (count >= matiere.nombre_exclus) {
       
        const etudiant = await this.prisma.etudiant.findUnique({
          where: { auth_id: authId },
          select: { nom: true, prenom: true, situation: true, specialite: true, groupe: true, maladeCr: true }
        });

        if (etudiant) {
          const decisionExistante = decisions.find(d => 
            d.studentAuthId === authId && d.matiereId === matiere.id
          );

         
          const profIds = Array.from(studentProfsMap[authId] || []);
          const nomsProfs = profIds.map(id => profMap[id] || "Enseignant non identifié").join(' / ');

          alertes.push({
            authId: authId,
            nom: etudiant.nom,
            prenom: etudiant.prenom,
            niveau: etudiant.situation,
            specialite: etudiant.specialite || '-',
            groupe: etudiant.groupe,
            module: matiere.nom_matiere,
            matiereId: matiere.id,
            nbAbsences: count,
            maladeCr: etudiant.maladeCr,
            Enseignant: nomsProfs || "Non spécifié", 
            statut: decisionExistante ? decisionExistante.status : 'En Attente'
          });
        }
      }
    }
  }


  return {
    configGenerale: matieres.length > 0 ? {
      seuil: (matieres as any).nombre_exclus,
      methode: (matieres as any).Methode_calcule
    } : null,
    etudiantsEnAlerte: alertes
  };
}
async updateGlobalExclusionConfig(newSeuil: number, newMethode: boolean) {
  
  const updateResult = await this.prisma.matiere.updateMany({
    data: {
      nombre_exclus: newSeuil,
      Methode_calcule: newMethode,
    },
  });

  return {
    success: true,
    message: `Configuration mise à jour pour ${updateResult.count} modules.`,
    newSeuil,
    newMethode: newMethode ? 'Justifiée + Non Justifiée' : 'Uniquement Non Justifiée'
  };
}

async getDossierExclusionEtudiant(authId: string, matiereId: number) {
  const [etudiant, matiere, seances, justificatifs] = await Promise.all([
    this.prisma.etudiant.findUnique({ where: { auth_id: authId } }),
    this.prisma.matiere.findUnique({ where: { id: matiereId } }),
    this.prisma.absence.findMany({
      where: { matiereId: matiereId, absences: { has: authId } },
      orderBy: { dateAbsence: 'desc' }
    }),
    this.prisma.justificatif.findMany({
      where: { studentAuthId: authId, status: 'VALIDE', matiereIds: { has: matiereId } }
    })
  ]);

  const historique = await Promise.all(seances.map(async (seance) => {
    const isJustified = justificatifs.some(j => 
      seance.dateAbsence >= j.dateAbsenceDebut && seance.dateAbsence <= j.dateAbsenceFin
    );

    
    const joursSemaine = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
    const jourNom = joursSemaine[seance.dateAbsence.getDay()];

    
    const emploisPossibles = await this.prisma.emploi_du_temps.findMany({
      where: {
        matiereId: matiereId,
        jour: { equals: jourNom, mode: 'insensitive' }, 
        situation: seance.situation,
      }
    });

    const emploiMatch = emploisPossibles.find(e => {
     
      const isSameGroup = e.groupe.some(g => g.trim() === seance.groupe.toString());
      if (!isSameGroup) return false;

     
      const formatTime = (d: Date) => {
        
        const hh = d.getHours().toString().padStart(2, '0');
        const mm = d.getMinutes().toString().padStart(2, '0');
        const hhUTC = d.getUTCHours().toString().padStart(2, '0');
        const mmUTC = d.getUTCMinutes().toString().padStart(2, '0');
        
        // نرجع المصفوفتين لنجرب المطابقة مع أي منهما
        return [`${hh}:${mm}`, `${hhUTC}:${mmUTC}`];
      };

      const [localTime, utcTime] = formatTime(e.heureDebut);
      
      
      return localTime === seance.heureDebut || utcTime === seance.heureDebut;
    });

    let heureFinStr = "--:--";
    if (emploiMatch && emploiMatch.heureFin) {
      
      const h = emploiMatch.heureFin.getHours().toString().padStart(2, '0');
      const m = emploiMatch.heureFin.getMinutes().toString().padStart(2, '0');
      heureFinStr = `${h}:${m}`;
    }

    return {
      date: seance.dateAbsence.toLocaleDateString('fr-FR'),
      intervalleHeure: `${seance.heureDebut}---${heureFinStr}`, 
      isJustified: isJustified
    };
  }));

  return {
    nomComplet: `${etudiant.nom} ${etudiant.prenom}`,
    module: matiere.nom_matiere,
    absJustifiee: historique.filter(h => h.isJustified).length,
    absNonJustifiee: historique.filter(h => !h.isJustified).length,
    historique: historique,
    maladeCr: etudiant.maladeCr
  };
}

async prononcerExclusion(studentAuthId: string, matiereId: number) {
  try {
    const decision = await this.prisma.exclusionRecord.upsert({
      where: {
        
        studentAuthId_matiereId: {
          studentAuthId: studentAuthId,
          matiereId: matiereId,
        },
      },
      update: {
        status: 'EXCLU',
        dateDecision: new Date(),
      },
      create: {
        studentAuthId: studentAuthId,
        matiereId: matiereId,
        status: 'EXCLU',
      },
    });

    return {
      success: true,
      message: "L'étudiant a été marqué comme exclu avec succès.",
      data: decision,
    };
  } catch (error) {
    throw new Error("Erreur lors de la prononciation de l'exclusion : " + error);
  }
}

async accorderDerogation(studentAuthId: string, matiereId: number) {
  return await this.prisma.exclusionRecord.upsert({
    where: {
      studentAuthId_matiereId: {
        studentAuthId: studentAuthId,
        matiereId: matiereId,
      },
    },
    update: { status: 'DEROGATION', dateDecision: new Date() },
    create: {
      studentAuthId: studentAuthId,
      matiereId: matiereId,
      status: 'DEROGATION',
    },
  });
}

async afficherparametres(){
  const seuil = await this.prisma.matiere.findFirst({

    select: { Methode_calcule: true ,nombre_exclus:true }
  });
  return {seuil: seuil.nombre_exclus, Methode_calcule: seuil.Methode_calcule}
}

async rechercherDansListeExclusion(listeExclusion: any, query: string): Promise<any> {
  // 1. الاحتفاظ بالـ configGenerale الأصلية كما هي
  const configGenerale = listeExclusion?.configGenerale || {};
  
  // 2. استخراج المصفوفة الحقيقية للطلاب قبل الفلترة
  let arrayToFilter: any[] = [];
  if (listeExclusion && Array.isArray(listeExclusion.etudiantsEnAlerte)) {
    arrayToFilter = listeExclusion.etudiantsEnAlerte;
  } else if (Array.isArray(listeExclusion)) {
    arrayToFilter = listeExclusion;
  }

  console.log(`📊 Nombre d'étudiants avant filtrage: ${arrayToFilter.length}`);

  // 3. إذا كان شريط البحث فارغاً، نرجع الكائن الأصلي كما هو دون تصفية
  if (!query || query.trim() === '') {
    return {
      configGenerale,
      etudiantsEnAlerte: arrayToFilter
    };
  }

  const searchTxt = query.toLowerCase().trim();

  // 4. القيام بالفلترة الدقيقة داخل المصفوفة
  const filteredEtudiants = arrayToFilter.filter((item) => {
    const nom = item.nom ? String(item.nom).toLowerCase().trim() : '';
    const prenom = item.prenom ? String(item.prenom).toLowerCase().trim() : '';
    const moduleName = item.module ? String(item.module).toLowerCase().trim() : '';

    return nom.includes(searchTxt) || prenom.includes(searchTxt) || moduleName.includes(searchTxt);
  });

  console.log(`🎯 Nombre d'étudiants après filtrage: ${filteredEtudiants.length}`);

  // 🌟 5. الحل: إرجاع البيانات بنفس الهيكل المطلوب لـ Swagger و Flutter
  return {
    configGenerale: configGenerale,
    etudiantsEnAlerte: filteredEtudiants // المصفوفة المفلترة الآن بداخل الحقل الصحيح!
  };
}
async getAdminProfile(authId: string) {
  const admin = await this.prisma.admin.findUnique({
    where: { auth_id: authId },
    select: {
      nom: true,
      prenom: true,
    }
  });

  if (!admin) throw new Error("Profil Admin introuvable");

  return {
    nomComplet: `${admin.prenom} ${admin.nom}`, 
  };
}

async rechercherEtudiant(query: string){
  const cleanQuery = query.trim();
}
async getUnreadNotifications() {
  const notifications = await this.prisma.contact_admin.findMany({
    where: {
      statut: "non_lu" 
    },
    orderBy: {
      createdAt: 'desc'
    },
    select: {
      id: true,
      senderName: true,
      authId: true,
      description: true,
      sujet: true,
      createdAt: true,
      role: true
    }
  });

  return notifications.map(notif => ({
    id: notif.id,
    authId: notif.authId,
    senderName: notif.senderName,
    message: notif.description,
    titre: notif.sujet,
    role: notif.role,
    date: notif.createdAt.toLocaleDateString('fr-FR')
  }));
}

async markAsRead(id: number) {
  return await this.prisma.contact_admin.update({
    where: { id: id },
    data: { statut: "lu" }
  });
}

async getFcmToken(authId: string): Promise<string | null> {
  const cleanAuthId = String(authId).trim();

  try {
    // 1. البحث في جدول الطلاب باستخدام المطابقة المباشرة للـ UUID
    const student = await this.prisma.etudiant.findFirst({
      where: { 
        auth_id: cleanAuthId // مطابقة مباشرة وصريحة (بدون mode: 'insensitive')
      },
      select: { fcmToken: true }
    });

    if (student) return student.fcmToken;

    // 2. البحث في جدول الأساتذة بنفس الطريقة الأمنة للـ UUID
    const prof = await this.prisma.professeur.findFirst({
      where: { 
        auth_id: cleanAuthId // مطابقة مباشرة وصريحة
      },
      select: { fcmToken: true }
    });

    return prof?.fcmToken || null;
  } catch (error) {
    console.error("Erreur lors de la récupération du token FCM:", error);
    return null;
  }
}
async respondAndNotify(targetAuthId: string, title: string, content: string,auth_sender) {
  const token = await this.getFcmToken(targetAuthId);

  // تنسيق الرسالة
  const notificationTitle = `${title}`;
  const notificationContent = `${content}`;

  // إرسال عبر Firebase
  if (token) {
    const fcmMessage = {
      notification: { title: notificationTitle, body: notificationContent },
      token: token,
      data: { type: 'ADMIN_REPLY' },
    };

    try {
      await firebaseAdmin.messaging().send(fcmMessage); // السطر المطلوب
    } catch (error) {
      console.error("Firebase Error:", error);
    }
  }

  // حفظ في جدول Notification (باستخدام الموديل الخاص بك)
  return await this.prisma.notification.create({
    data: {
      title: notificationTitle,
      content: notificationContent,
      from: 'Service Administration',
      auth_sender: auth_sender, // معرف الأدمن
      targetStudentId: [targetAuthId],
      isGlobal: false,
    },
  });
}

// admin.service.ts

async searchEtudiants(query: string) {
  const cleanQuery = query.trim();
  
  // 1. استرجاع قائمة الطلاب النشطين من قاعدة البيانات
  const etudiants = await this.prisma.etudiant.findMany({
    where: {
      OR: [
        { nom: { contains: cleanQuery, mode: 'insensitive' } },
        { prenom: { contains: cleanQuery, mode: 'insensitive' } },
        {
          AND: [
            { nom: { contains: cleanQuery, mode: 'insensitive' } },
            { prenom: { contains: cleanQuery, mode: 'insensitive' } }
          ],
        },
      ],
    },
    select: {
      nom: true,
      prenom: true,
      email: true,
      situation: true,
      specialite: true,
      groupe: true,
      matricule: true,
      date_naissance: true,
      willaya_naiss: true,
      maladeCr: true,
      auth_id: true,
    },
  });

  // 2. المرور على النتائج وتركيب حقل الـ fullname لكل طالب بأمان
  return etudiants.map(etudiant => ({
    ...etudiant,
    fullname: `${etudiant.nom} ${etudiant.prenom}` // ✅ تم التركيب هنا بنجاح
  }));
}

async searchEtudiantsArchives(query: string) {
  const cleanQuery = query.trim();
  
  // 1. استرجاع قائمة الطلاب المؤرشفين من قاعدة البيانات
  const etudiantsArchives = await this.prisma.archive.findMany({
    where: {
      OR: [
        { nom: { contains: cleanQuery, mode: 'insensitive' } },
        { prenom: { contains: cleanQuery, mode: 'insensitive' } },
        {
          AND: [
            { nom: { contains: cleanQuery, mode: 'insensitive' } },
            { prenom: { contains: cleanQuery, mode: 'insensitive' } }
          ],
        },
      ],
    },
    select: {
      nom: true,
      prenom: true,
      email: true,
      situation: true,
      specialite: true,
      groupe: true,
      matricule: true,
      date_naissance: true,
      willaya_naiss: true,
      maladeCr: true,
      authId: true
      // 🌟 أزلنا السطر الخاطئ من هنا
    },
  });

  // 2. المرور على النتائج وتركيب حقل الـ fullname لكل طالب مؤرشف بأمان
  return etudiantsArchives.map(etudiant => ({
    ...etudiant,
    fullname: `${etudiant.nom} ${etudiant.prenom}` // ✅ يتم التركيب هنا داخل الـ memory بعد جلب البيانات
  }));
}
async searchEnseignants(query: string) {
  const cleanQuery = query.trim();

  // 1. البحث عن الأساتذة بناءً على الاسم أو اللقب
  const enseignants = await this.prisma.professeur.findMany({
    where: {
      OR: [
        { nom: { contains: cleanQuery, mode: 'insensitive' } },
        { prenom: { contains: cleanQuery, mode: 'insensitive' } },
        {
          AND: [
            { nom: { contains: cleanQuery, mode: 'insensitive' } },
            { prenom: { contains: cleanQuery, mode: 'insensitive' } }
          ],
        },
      ],
    },
    orderBy: { nom: 'asc' }
  });

  // 2. ربط المواد لكل أستاذ وتركيب الاسم الكامل بشكل فردي
  const results = await Promise.all(
    enseignants.map(async (prof) => {
      const matieres = await this.prisma.matiere.findMany({
        where: {
          professors_auth_ids: {
            has: prof.auth_id,
          },
        },
        select: { nom_matiere: true },
      });

      return {
        ...prof,
        // تجميع المواد في نص واحد للعرض
        modules: matieres.map((m) => m.nom_matiere).join('\n'),
        // 🌟 تركيب الاسم الكامل هنا لكل عنصر داخل المصفوفة بأمان
        fullname: `${prof.nom} ${prof.prenom}` 
      };
    }),
  );

  // 🌟 إرجاع مصفوفة النتائج مباشرة لتستقبليها في الـ Flutter كـ List
  return results;
}

async searchEnseignantsArchives(query: string) {
  const cleanQuery = query.trim();

  // 1. البحث عن الأساتذة المؤرشفين بناءً على الاسم أو اللقب
  const enseignants = await this.prisma.archiveEnseignant.findMany({
    where: {
      OR: [
        { nom: { contains: cleanQuery, mode: 'insensitive' } },
        { prenom: { contains: cleanQuery, mode: 'insensitive' } },
        {
          AND: [
            { nom: { contains: cleanQuery, mode: 'insensitive' } },
            { prenom: { contains: cleanQuery, mode: 'insensitive' } }
          ],
        },
      ],
    },
    orderBy: { nom: 'asc' }
  });

  // 2. ربط المواد لكل أستاذ وُجد في الأرشيف وتركيب الاسم الكامل
  const results = await Promise.all(
    enseignants.map(async (prof) => {
      const matieres = await this.prisma.matiere.findMany({
        where: {
          professors_auth_ids: {
            // 🌟 تأكدي إن كان في جدول الأرشيف مكتوباً authId أو auth_id
            has: prof.auth_id || (prof as any).auth_id, 
          },
        },
        select: { nom_matiere: true },
      });

      return {
        ...prof,
        // تجميع المواد في نص واحد للعرض
        modules: matieres.map((m) => m.nom_matiere).join('\n'),
        // 🌟 تركيب الاسم الكامل بأمان لكل أستاذ مؤرشف داخل المصفوفة
        fullname: `${prof.nom} ${prof.prenom}`
      };
    }),
  );

  // إرجاع المصفوفة النظيفة مباشرة لتستقبليها كـ List في Flutter
  return results;
}

async importSallesFromExcel(file: Express.Multer.File) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Fichier invalide ou corrompu.');
    }

    try {
      // 1. قراءة ملف الاكسل من الذاكرة مؤقتاً (Buffer)
     // قراءة اسم الورقة الأولى مع التحويل عبر unknown لقمع الخطأ ts(2352)
     const workbook = XLSX.read(file.buffer, { type: 'buffer' });
const sheetName = (workbook.SheetNames as unknown) as string;

if (!sheetName) {
  throw new BadRequestException("Le fichier Excel ne contient aucune feuille de calcul.");
}

// سيعمل الآن بسلاسة وبأمان كامل
const worksheet = workbook.Sheets[sheetName];
      // 3. تحويل الأسطر إلى كائنات JSON مصفوفة لسهولة معالجتها
      const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);

      if (rawData.length === 0) {
        throw new BadRequestException("Le fichier Excel est vide.");
      }

      const sallesToSave = [];

      // 4. معالجة البيانات سطر بسطر وتجهيزها لتطابق الـ Schema لـ SalleExamen
      for (const row of rawData) {
        // التحقق من الحقول الإجبارية في ملف الاكسل
        if (!row.salleName || !row.situation) {
          continue; // تخطي السطور الناقصة بأمان دون تعطيل العملية كاملة
        }

        // معالجة معرّفات الطلاب: تحويل السلسلة النصية المفصولة بفاصلة إلى مصفوفة نصوص string[]
        let studentIds: string[] = [];
        if (row.studentAuthIds) {
          studentIds = String(row.studentAuthIds)
            .split(',')
            .map(id => id.trim())
            .filter(id => id.length > 0);
        }

        // بناء الكائن مطابقاً تماماً لجدول SalleExamen
        sallesToSave.push({
          salleName: String(row.salleName).trim(),
          situation: String(row.situation).trim(),
          specialite: row.specialite ? String(row.specialite).trim() : null,
          studentAuthIds: studentIds, // مصفوفة الـ UUIDs للطلاب
        });
      }

      if (sallesToSave.length === 0) {
        throw new BadRequestException("Aucune donnée valide à insérer.");
      }

      // 🌟 5. الحفظ الفعلي والمباشر في قاعدة البيانات دفعة واحدة (Bulk Insert)
      const result = await this.prisma.salleExamen.createMany({
        data: sallesToSave,
        skipDuplicates: true, // يتخطى السجلات إذا تكررت لمنع الأخطاء
      });

      // 6. إرجاع استجابة نجاح واضحة لواجهة الـ Dashboard
      return {
        success: true,
        message: `${result.count} salles d'examen ont été importées et enregistrées avec succès !`,
        count: result.count,
      };

    } catch (error) {
      console.error("❌ Erreur d'insertion dans la base de données:", error);
      throw new BadRequestException("Échec de l'enregistrement des données. Vérifiez le format du fichier Excel.");
    }
  }

  async importMatieresFromExcel(file: Express.Multer.File) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Fichier invalide ou corrompu.');
    }

    try {
      const workbook = XLSX.read(file.buffer, { type: 'buffer' });
      
      // حل مشكلة النوع الصارم لـ TypeScript باستخدام التحويل المزدوج عبر unknown لقمع الخطأ
      const sheetName = (workbook.SheetNames as unknown) as string;
      if (!sheetName) {
        throw new BadRequestException("Le fichier Excel ne contient aucune feuille.");
      }
      
      const worksheet = workbook.Sheets[sheetName];
      const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);

      if (rawData.length === 0) {
        throw new BadRequestException("Le fichier Excel est vide.");
      }

      const matieresToSave = [];

      for (const row of rawData) {
        // الحقول الإجبارية لكي لا يحدث فشل أثناء الإدخال
        if (!row.nom_matiere || !row.situation) {
          continue; 
        }

        // 1. معالجة التخصصات (تحويل النصوص المفصولة بفاصلة إلى مصفوفة String[])
        let specialitesArray: string[] = [];
        if (row.specialite) {
          specialitesArray = String(row.specialite)
            .split(',')
            .map(s => s.trim())
            .filter(s => s.length > 0);
        }

        // 2. معالجة معرّفات الأساتذة إن وُجدت في الملف
        let professorsArray: string[] = [];
        if (row.professors_auth_ids) {
          professorsArray = String(row.professors_auth_ids)
            .split(',')
            .map(id => id.trim())
            .filter(id => id.length > 0);
        }

        // 3. بناء الكائن مع تحويل الأرقام بأمان وتعيين قيم افتراضية إذا كانت الخلايا فارغة
        matieresToSave.push({
          nom_matiere: String(row.nom_matiere).trim(),
          situation: String(row.situation).trim(),
          coefficient: row.coefficient ? Number(row.coefficient) : 1,
          nombre_exclus: row.nombre_exclus ? Number(row.nombre_exclus) : 5,
          specialite: specialitesArray,
          professors_auth_ids: professorsArray,
          Methode_calcule: row.Methode_calcule !== undefined ? String(row.Methode_calcule).toLowerCase() === 'true' : true,
        });
      }

      if (matieresToSave.length === 0) {
        throw new BadRequestException("Aucune donnée valide à insérer.");
      }

      // الحفظ المباشر والسريع في جدول matiere
      const result = await this.prisma.matiere.createMany({
        data: matieresToSave,
        skipDuplicates: true,
      });

      return {
        success: true,
        message: `${result.count} matières ont été importées et enregistrées avec succès !`,
        count: result.count,
      };

    } catch (error) {
      console.error("❌ Erreur d'insertion des matières:", error);
      throw new BadRequestException("Échec de l'enregistrement des matières. Vérifiez le format du fichier Excel.");
    }
  }

  async importEmploisFromExcel(file: Express.Multer.File) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Fichier invalide ou corrompu.');
    }

    try {
      const workbook = XLSX.read(file.buffer, { type: 'buffer' });
      const sheetName = (workbook.SheetNames as unknown) as string;
      
      if (!sheetName) {
        throw new BadRequestException("Le fichier Excel ne contient aucune feuille.");
      }

      const worksheet = workbook.Sheets[sheetName];
      const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);

      if (rawData.length === 0) {
        throw new BadRequestException("Le fichier Excel est vide.");
      }

      const emploisToSave = [];
      const baseDate = new Date(); // سنستخدم تاريخ اليوم كقاعدة لتركيب الوقت بأمان

      for (const row of rawData) {
        // الحقول الأساسية المطلوبة لإنشاء الحصة الدراسية
        if (!row.jour || !row.heureDebut || !row.heureFin || !row.typeSeance || !row.matiereId) {
          continue; // تخطي السطور غير المكتملة
        }

        // 1. تحويل الوقت النصي (مثل "08:30") إلى كائن DateTime كامل
        const [startH, startM] = String(row.heureDebut).split(':').map(Number);
        const [endH, endM] = String(row.heureFin).split(':').map(Number);

        const dDebut = new Date(baseDate);
        dDebut.setHours(startH || 8, startM || 0, 0, 0);

        const dFin = new Date(baseDate);
        dFin.setHours(endH || 9, endM || 30, 0, 0);

        // 2. معالجة مصفوفة المجموعات (Groupe) المفصولة بفاصلة
        let groupesArray: string[] = [];
        if (row.groupe) {
          groupesArray = String(row.groupe)
            .split(',')
            .map(g => g.trim())
            .filter(g => g.length > 0);
        }

        // 3. بناء الكائن ومطابقته للـ Schema والعلاقات
        emploisToSave.push({
          jour: String(row.jour).trim(),
          heureDebut: dDebut,
          heureFin: dFin,
          typeSeance: String(row.typeSeance).trim(),
          salle: String(row.salle || '').trim(),
          situation: String(row.situation || '').trim(),
          specialite: row.specialite ? String(row.specialite).trim() : null,
          section: row.section ? String(row.section).trim() : null,
          groupe: groupesArray,
          matiereId: Number(row.matiereId), // ربط المعرف بالـ ID الفعلي للمادة
          professeurId: row.professeurId ? String(row.professeurId).trim() : null, // ربط بـ UUID الأستاذ إن وُجد
        });
      }

      if (emploisToSave.length === 0) {
        throw new BadRequestException("Aucune donnée d'emploi du temps valide à insérer.");
      }

      // 4. الحفظ في قاعدة البيانات
      const result = await this.prisma.emploi_du_temps.createMany({
        data: emploisToSave,
        skipDuplicates: true,
      });

      return {
        success: true,
        message: `${result.count} séances d'emploi du temps importées avec succès !`,
        count: result.count,
      };

    } catch (error) {
      console.error("❌ Erreur d'insertion de l'emploi du temps:", error);
      throw new BadRequestException("Échec de l'importation. Vérifiez les IDs des matières/professeurs et le format des heures (HH:MM).");
    }
  }

  async importExamensFromExcel(file: Express.Multer.File, examType: 'EMD' | 'REMPLACEMENT') {
    if (!file || !file.buffer) {
      throw new BadRequestException('Fichier invalide ou corrompu.');
    }

    try {
      const workbook = XLSX.read(file.buffer, { type: 'buffer' });
      const sheetName = (workbook.SheetNames as unknown) as string;
      const worksheet = workbook.Sheets[sheetName];
      const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);

      if (rawData.length === 0) {
        throw new BadRequestException("Le fichier Excel est vide.");
      }

      // 🌟 خطوة التحسين الكبرى: جلب جميع المواد مسبقاً لبناء خريطة مطابقة سريعة
      const allMatieres = await this.prisma.matiere.findMany({
        select: { id: true, nom_matiere: true }
      });

      // تحويل المصفوفة إلى Map (مفتاح: اسم المادة بـ lowercase، قيمة: المعرف الرقمي id)
      const matiereMap = new Map<string, number>();
      allMatieres.forEach(m => {
        matiereMap.set(m.nom_matiere.trim().toLowerCase(), m.id);
      });

      const examensToSave = [];

      for (const row of rawData) {
        // التحقق من الحقول الأساسية (الأدمن يملأ حقل matiereName في الإكسل)
        if (!row.date || !row.heureDebut || !row.heureFin || !row.salle || !row.matiereName || !row.situation) {
          continue; 
        }

        const excelMatiereName = String(row.matiereName).trim();
        
        // 🌟 البحث عن الـ id المقابل لاسم المادة من الـ Map
        const foundMatiereId = matiereMap.get(excelMatiereName.toLowerCase());

        // إذا لم يجد اسم المادة في قاعدة البيانات، يتخطى السطر أو يرفع خطأ لحماية قيد الـ Foreign Key
        if (!foundMatiereId) {
          console.warn(`⚠️ La matière "${excelMatiereName}" n'existe pas dans la table Matiere. Ligne sautée.`);
          continue; 
        }

        // معالجة التاريخ والوقت
        const examDate = new Date(row.date);
        if (isNaN(examDate.getTime())) continue;

        const [startH, startM] = String(row.heureDebut).split(':').map(Number);
        const [endH, endM] = String(row.heureFin).split(':').map(Number);

        const dDebut = new Date(examDate);
        dDebut.setHours(startH || 0, startM || 0, 0, 0);

        const dFin = new Date(examDate);
        dFin.setHours(endH || 0, endM || 0, 0, 0);

        const responsablesArray = row.responsables
          ? String(row.responsables).split(',').map(r => r.trim()).filter(r => r.length > 0)
          : [];

        const surveillancesArray = row.surveillances
          ? String(row.surveillances).split(',').map(s => s.trim()).filter(s => s.length > 0)
          : [];

        // بناء كائن الامتحان المكتمل لـ Prisma
        examensToSave.push({
          date: examDate,
          heureDebut: dDebut,
          heureFin: dFin,
          salle: String(row.salle).trim(),
          type: examType,
          matiereName: excelMatiereName, // حفظ الاسم المكتوب للتوثيق
          matiereId: foundMatiereId,     // 🌟 تم الملء التلقائي والربط بنجاح!
          situation: String(row.situation).trim(),
          specialite: row.specialite ? String(row.specialite).trim() : null,
          responsables: responsablesArray,
          surveillances: surveillancesArray,
        });
      }

      if (examensToSave.length === 0) {
        throw new BadRequestException(`Aucun examen valide trouvé ou correspondances de matières introuvables.`);
      }

      // الإدخال الجماعي الآمن
      const result = await this.prisma.examen.createMany({
        data: examensToSave,
        skipDuplicates: true,
      });

      return {
        success: true,
        message: `${result.count} examens de type (${examType}) importés avec génération automatique des IDs !`,
        count: result.count,
      };

    } catch (error) {
      console.error(`❌ Erreur d'importation des examens:`, error);
      throw new BadRequestException("Échec de l'importation massive des examens.");
    }
  }

  async importProfesseursFromExcel(file: Express.Multer.File) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Fichier invalide ou corrompu.');
    }

    try {
      const workbook = XLSX.read(file.buffer, { type: 'buffer' });
      const sheetName = (workbook.SheetNames as unknown) as string;
      const worksheet = workbook.Sheets[sheetName];
      const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);

      let successCount = 0;

      for (const row of rawData) {
        if (!row.nom || !row.prenom || !row.email || !row.willaya_naiss || !row.date_naissance) {
          continue; // Saute les lignes incomplètes
        }

        const email = String(row.email).trim().toLowerCase();

        // Évite les doublons locaux
        const existingProf = await this.prisma.professeur.findUnique({ where: { email } });
        if (existingProf) continue;

        // Récupération du mot de passe choisi par l'admin pour le professeur
        const profPassword = row.password ? String(row.password).trim() : `ProfEsiSba2026@`;

        let supabaseAuthId = null;

        try {
          // 🌟 Création du compte Enseignant dans Supabase Auth
          const { data: authUser, error: authError } = await this.supabaseAdmin.auth.admin.createUser({
            email: email,
            password: profPassword,
            email_confirm: true,
            user_metadata: { role: 'PROFESSOR', nom: row.nom, prenom: row.prenom }
          });

          if (authError) {
            console.error(`❌ Erreur Supabase Auth pour le professeur ${email}:`, authError.message);
            continue;
          }

          supabaseAuthId = authUser.user.id;

        } catch (err) {
          console.error(`Erreur Auth Professeur ${email}`, err);
          continue;
        }

        // 🌟 Enregistrement du professeur dans votre table Prisma
        await this.prisma.professeur.create({
          data: {
            auth_id: supabaseAuthId,
            nom: String(row.nom).trim(),
            prenom: String(row.prenom).trim(),
            email: email,
            role: row.role ? String(row.role).trim() : 'PROFESSOR',
            description: row.description ? String(row.description).trim() : null,
            willaya_naiss: String(row.willaya_naiss).trim(),
            date_naissance: new Date(row.date_naissance),
          }
        });

        successCount++;
      }

      return {
        success: true,
        message: `${successCount} professeurs ont été créés dans Supabase Auth et synchronisés en BDD !`,
      };

    } catch (error) {
      console.error("❌ Erreur globale lors de l'importation des professeurs:", error);
      throw new BadRequestException("Échec de l'importation massive des professeurs.");
    }
  }

  async importEtudiantsFromExcel(file: Express.Multer.File) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Fichier invalide ou corrompu.');
    }

    try {
      const workbook = XLSX.read(file.buffer, { type: 'buffer' });
      const sheetName = (workbook.SheetNames as unknown) as string;
      const worksheet = workbook.Sheets[sheetName];
      const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);

      let successCount = 0;

      for (const row of rawData) {
        // Vérification des champs obligatoires
        if (!row.nom || !row.prenom || !row.email || !row.matricule || !row.situation || !row.groupe || !row.section) {
          continue; // Saute la ligne si elle est incomplète
        }

        const email = String(row.email).trim().toLowerCase();
        
        // Évite les doublons locaux dans PostgreSQL
        const existingStudent = await this.prisma.etudiant.findUnique({ where: { email } });
        if (existingStudent) continue;

        // Récupération du mot de passe depuis le fichier Excel (ex: numéro de bac)
        // Si la colonne est vide, on met un mot de passe temporaire par sécurité
        const userPassword = row.password ? String(row.password).trim() : `EsiSba2026@`;

        let supabaseAuthId = null;

        try {
          // 🌟 Création du compte dans Supabase Auth avec le mot de passe de l'Excel
          const { data: authUser, error: authError } = await this.supabaseAdmin.auth.admin.createUser({
            email: email,
            password: userPassword,
            email_confirm: true, // Active le compte immédiatement sans envoyer d'e-mail de vérification
            user_metadata: { role: 'STUDENT', nom: row.nom, prenom: row.prenom }
          });

          if (authError) {
            console.error(`❌ Erreur Supabase Auth pour ${email}:`, authError.message);
            continue; // Passe à l'étudiant suivant si la création Auth échoue (ex: e-mail déjà pris sur Supabase)
          }

          supabaseAuthId = authUser.user.id; // Récupération du UUID généré

        } catch (err) {
          console.error(`Erreur lors de la création d'auth pour ${email}`, err);
          continue;
        }

        // 🌟 Enregistrement de l'étudiant dans la base de données Prisma avec son auth_id
        await this.prisma.etudiant.create({
          data: {
            email: email,
            auth_id: supabaseAuthId,
            role: 'STUDENT',
            nom: String(row.nom).trim(),
            prenom: String(row.prenom).trim(),
            etablissement: row.etablissement ? String(row.etablissement).trim() : 'ESI-SBA',
            situation: String(row.situation).trim(),
            groupe: Number(row.groupe),
            section: String(row.section).trim(),
            specialite: row.specialite ? String(row.specialite).trim() : null,
            willaya_naiss: String(row.willaya_naiss || '').trim(),
            commune: String(row.commune || '').trim(),
            date_naissance: row.date_naissance ? new Date(row.date_naissance) : new Date(),
            matricule: String(row.matricule).trim(),
            maladeCr: row.maladeCr !== undefined ? String(row.maladeCr).toLowerCase() === 'true' : false,
          }
        });

        successCount++;
      }

      return {
        success: true,
        message: `${successCount} étudiants ont été créés dans Supabase Auth et enregistrés avec succès !`,
      };

    } catch (error) {
      console.error("❌ Erreur globale lors de l'importation des étudiants:", error);
      throw new BadRequestException("Échec de l'importation massive des étudiants.");
    }
  }
}



