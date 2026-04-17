import { Injectable } from '@nestjs/common';
import { CreateAdminDto, CreateEtudiantDto, CreateProfDto, CreateScolariteDto, UpdateScolariteDto } from './dto/create-admin.dto';

import { PrismaService } from '../prisma.service';
import { User } from '@supabase/supabase-js';
import { createClient ,SupabaseClient} from '@supabase/supabase-js';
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
    const today = new Date();
  

    // Extraction des modules selon le niveau/spécialité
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
            situation: niveau,
            specialite: specialite,
          },
        },
      },
    });

    return modules.map((m) => ({
      module: m.nom_matiere,
      count: m.absences.reduce((sum, rec) => sum + (rec.absences?.length || 0), 0),
    }));}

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
    // --- 1. إعداد التواريخ بدقة لضمان صحة النسبة المئوية ---
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const formattedDate = today.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    // --- 2. جلب البيانات من قاعدة البيانات ---
    const [absTodayRecs, absYesterdayRecs, totalChronic, allMatieres] = await Promise.all([
      // غيابات اليوم (كل المدرسة)
      this.prisma.absence.findMany({
        where: { dateAbsence: { gte: today }, typeSeance: "Séance normal" },
      }),
      // غيابات أمس (كل المدرسة)
      this.prisma.absence.findMany({
        where: { dateAbsence: { gte: yesterday, lt: today }, typeSeance: "Séance normal" },
      }),
      // الأمراض المزمنة (كل المدرسة)
      this.prisma.etudiant.count({ where: { maladeCr: true } }),
      // المواد مع غياباتها (للمستوى المحدد فقط) لحساب الإقصاء
      this.prisma.matiere.findMany({
        where: { 
          situation: niveau, 
          specialite: specialite ? { has: specialite } : undefined 
        },
        include: { 
          absences: { where: { typeSeance: "Séance normal" } } 
        },
      }),
    ]);

    // --- 3. حساب الأعداد والنسب المئوية (Trend) ---
    const countToday = absTodayRecs.reduce((sum, r) => sum + (r.absences?.length || 0), 0);
    const countYesterday = absYesterdayRecs.reduce((sum, r) => sum + (r.absences?.length || 0), 0);
// --- الحساب الدقيق للنسبة (Trend Calculation) ---
let trendPercentage = "0%";
let isUp = true;

// 1. تحديد الاتجاه (زيادة أم نقصان)
isUp = countToday >= countYesterday;

if (countYesterday > 0) {
 
  const difference = (countToday / countYesterday);
  const difference2 = (countYesterday / countToday);
  
  // حساب نسبة هذا الفرق بالنسبة لغيابات أمس
  let rawPercentage = Math.round((difference ) * 100);
  let rawPercentage2= Math.round((difference2 ) * 100);
  
  // تطبيق سقف الـ 100% (إذا تضاعفت الغيابات أو أكثر، تظهر 100%)
  if (rawPercentage > 100) rawPercentage = rawPercentage2;

  trendPercentage = `${rawPercentage}%`;
} else {
  // حالة خاصة: إذا كان أمس 0 واليوم هناك غيابات (زيادة مطلقة)
  if (countToday > 0) {
    trendPercentage = "100%";
    isUp = true;
  } else {
    // كلاهما صفر
    trendPercentage = "0%";
    isUp = false;
  }
}

    // --- 4. حساب Proche Exclusion (ن - 1) للمستوى المحدد ---
    let nearExclusionCount = 0;
    allMatieres.forEach((m) => {
      const studentMap: Record<string, number> = {};
      m.absences.forEach((rec) => {
        rec.absences.forEach((id) => {
          studentMap[id] = (studentMap[id] || 0) + 1;
        });
      });

      Object.values(studentMap).forEach((count) => {
        // إذا وصل الطالب للحد - 1 (مثلاً 4 من 5)
        if (count >= m.nombre_exclus - 1 && count < m.nombre_exclus) {
          nearExclusionCount++;
        }
      });
    });

    // --- 5. جلب بيانات الرسم البياني ---
    const chartData = await this.getAbsencesByModules(niveau, specialite);
    const allAttendanceRecords = await this.prisma.absence.findMany({
  where: { typeSeance: "Séance normal" }
});

let totalAbsencesCount = 0;
let totalPresencesCount = 0;

allAttendanceRecords.forEach(rec => {
  // مجموع الطلاب الغائبين في كل حصة
  totalAbsencesCount += rec.absences?.length || 0;
  // مجموع الطلاب الحاضرين في كل حصة
  totalPresencesCount += rec.presences?.length || 0;
});

// 2. حساب النسبة المئوية
// الإجمالي = (الغيابات + الحضور)
const totalCheckIns = totalAbsencesCount + totalPresencesCount;

let globalRate = "0.0%";

if (totalCheckIns > 0) {
  // النسبة = (عدد الغيابات / إجمالي الحضور والغياب) * 100
  const rateValue = (totalAbsencesCount / totalCheckIns) * 100;
  globalRate = rateValue.toFixed(1) + "%"; // مثلاً: 6.2%
}

    return {
      stats: {
        currentDate: formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1),
        absencesToday: countToday,
        absencesTrend: {
          percentage: trendPercentage,
          isUp: isUp,
         
        },
        chronicDiseases: totalChronic,
        procheExclusion: nearExclusionCount,
        globalRate: globalRate, // يمكنك حسابها بقسمة إجمالي الغيابات على الحضور
      },
      chart: chartData,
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
    fullName: `${a.nom} ${a.prenom}`,
    matricule: a.matricule,
    email: a.email,
    specialite: a.specialite,
    groupe: a.groupe,
    lastNiveau: a.situation,
    maladieCr: a.maladeCr,
    archiveDate: a.dateArchived.toLocaleDateString('fr-FR'),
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
  if (updateData.password) {
    await supabaseAdmin.auth.admin.updateUserById(
      authId,
      { password: updateData.password }
    );
  }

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
  // 1. جلب جميع الأساتذة
  const enseignants = await this.prisma.professeur.findMany({
    orderBy: { nom: 'asc' }
  });

  // 2. لكل أستاذ، سنبحث عن المواد التي يدرسها
  const results = await Promise.all(
    enseignants.map(async (prof) => {
      const matieres = await this.prisma.matiere.findMany({
        where: {
          professors_auth_ids: {
            has: prof.auth_id, // البحث عن الـ auth_id داخل المصفوفة
          },
        },
        select: { nom_matiere: true },
      });

      return {
        ...prof,
        // تحويل مصفوفة المواد إلى نص مفصول بأسطر كما في الصورة
        modules: matieres.map((m) => m.nom_matiere).join('\n'), 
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
        let modulesList = "Aucun module"; // قيمة افتراضية

        if (archivedProf.authId) {
          const matieres = await this.prisma.matiere.findMany({
            where: {
              professors_auth_ids: {
                has: archivedProf.authId, // البحث في مصفوفة المعرفات
              },
            },
            select: { nom_matiere: true },
          });

          if (matieres.length > 0) {
            modulesList = matieres.map((m) => m.nom_matiere).join('\n');
          }
        }

        return {
          ...archivedProf,
          modules: modulesList, // إضافة حقول المواد للنتيجة
        };
      }),
    );

    return results;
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
        authId: enseignant.auth_id,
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
      where: { authId: auth_id },
    });

    if (!archivedProf) {
      throw new Error("Enseignant non trouvé dans l'archive");
    }

    // 2. إعادة إنشائه في جدول الأساتذة (enseignant)
    const restored = await tx.professeur.create({
      data: {
        auth_id: archivedProf.authId,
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
      where: { authId: archivedProf.authId },
    });

    return restored;
  });
}

async createProf(data: CreateProfDto) {
  return await this.prisma.$transaction(async (tx) => {
    // 1. إنشاء المستخدم في Supabase Auth
    const { data: authUser, error: authError } = await this.supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true, // تفعيل الحساب تلقائياً
      user_metadata: { role: 'PROF' }
    });

    if (authError) throw new Error(`Erreur Supabase: ${authError.message}`);

    // 2. إنشاء سجل الطالب في Prisma باستخدام الـ id القادم من Supabase
    const prof = await tx.professeur.create({
      data: {
        auth_id: authUser.user.id, // الربط بين النظامين
        nom: data.nom,
        prenom: data.prenom,
        email: data.email,
        willaya_naiss: data.willayaNaiss || "Unknown",
        date_naissance: data.dateNaissance ? new Date(data.dateNaissance) : new Date(),
        role: 'PROF',
        description: data.description,
      },
    });

    return prof;
  });
}

async updateProfArchivees(authId: string, updateData: any) {
  // 1. تحديث كلمة المرور في Supabase Auth (إذا تم إدخالها)
  if (updateData.password) {
    await supabaseAdmin.auth.admin.updateUserById(
      authId,
      { password: updateData.password }
    );
  }

  // 2. تحديث بقية البيانات في جدول etudiant (Prisma)
  return await this.prisma.archiveEnseignant.update({
    where: { authId: authId },
    data: {
      nom: updateData.nom,
      prenom: updateData.prenom,
      email: updateData.email,
      description: updateData.description,
      
    }
  });
}
async updateProfWithPassword(authId: string, updateData: any) {
  // 1. تحديث كلمة المرور في Supabase Auth (إذا تم إدخالها)
  if (updateData.password) {
    await supabaseAdmin.auth.admin.updateUserById(
      authId,
      { password: updateData.password }
    );
  }

  // 2. تحديث بقية البيانات في جدول etudiant (Prisma)
  return await this.prisma.professeur.update({
    where: { auth_id: authId },
    data: {
      nom: updateData.nom,
      prenom: updateData.prenom,
      email: updateData.email,
      description: updateData.description,
    }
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
}