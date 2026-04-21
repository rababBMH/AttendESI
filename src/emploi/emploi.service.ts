import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateEmploiDto } from './dto/create-emploi.dto';
import { UpdateEmploiDto } from './dto/update-emploi.dto';
import { PrismaService } from '../prisma.service'
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import * as xlsx from 'xlsx';

@Injectable()
export class EmploiService {
  constructor(private prisma: PrismaService, private supabase: SupabaseService) {}

  async importFromExcel(file: Express.Multer.File) {
    const workbook = xlsx.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const rawData = xlsx.utils.sheet_to_json(worksheet);

   
    
const formattedData = rawData.map((row: any) => ({
  
  jour: row.Jour ? String(row.Jour).trim() : 'Dimanche',
  heureDebut: this.convertTimeToDate(this.parseTime(row.Heure_Debut)),
  heureFin: this.convertTimeToDate(this.parseTime(row.Heure_Fin)),
  salle: row.Salle.toString(),
  section: row.Section ? String(row.Section).trim() : null,
  situation: row.Situation.toString(),
  specialite: row.Specialite || null,
  matiereId: parseInt(row.MatiereId),
  professeurId: row.Id_Prof ? String(row.Id_Prof).trim() : null,
  typeSeance: row.Type ? String(row.Type) : 'Cours',
}));

   
return await this.prisma.emploi_du_temps.createMany({
    data: formattedData,
    skipDuplicates: true, 
  });
  }

  
  private mapDayToNumber(day: string): number {
    const days = { 'Dimanche': 0, 'Lundi': 1, 'Mardi': 2, 'Mercredi': 3, 'Jeudi': 4 };
    return days[day] ?? 0;
  }

async getStudentSchedule(studentId: string) {
  const student = await this.prisma.etudiant.findUnique({
    where: { auth_id: studentId },
    select: { situation: true, specialite: true, groupe: true, section: true }
  });

  if (!student) throw new NotFoundException('Étudiant non trouvé');

  const schedule = await this.prisma.emploi_du_temps.findMany({
    where: {
      situation: student.situation,
      AND: [
        {
          OR: [{ section: student.section }, { section: null }]
        },
        {
          OR: [{ specialite: student.specialite }, { specialite: null }]
        },
        {
          groupe: { has: String(student.groupe) }
        }
      ]
    },
    include: {
      matiere: { select: { nom_matiere: true } },
      professeur: { select: { nom: true, prenom: true } }
    },
    orderBy: { heureDebut: 'asc' }
  });

  // تحديد ترتيب الأيام لضمان عرضها بشكل صحيح في Flutter
  const daysOrder = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi'];

  // منطق التجميع حسب اليوم
  const groupedSchedule = schedule.reduce((acc: Record<string, any[]>, item) => {
    const day = item.jour;
    if (!acc[day]) acc[day] = [];

    acc[day].push({
      id: item.id,
      heureDebut: item.heureDebut,
      heureFin: item.heureFin,
      salle: item.salle,
      typeSeance: item.typeSeance,
      nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
      nomProfesseur: item.professeur 
        ? `M. ${item.professeur.nom} ${item.professeur.prenom}`.trim() 
        : 'Enseignant non assigné'
    });
    return acc;
  }, {});

  // تحويل النتيجة إلى مصفوفة مرتبة مع حذف الأيام التي ليس بها حصص
  return daysOrder
    .filter(day => groupedSchedule[day] && groupedSchedule[day].length > 0)
    .map(day => ({
      jour: day,
      seances: groupedSchedule[day]
    }));
}
////////////emploi examen//////////////
  // src/examen/examen.service.ts
private parseTime(value: any): string {
  if (!value) return "00:00:00";

  // 1. إذا كانت القيمة كائن Date (ناتج عن تنسيق الوقت في Excel)
  if (value instanceof Date) {
    const hours = value.getHours().toString().padStart(2, '0');
    const minutes = value.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}:00`;
  }

  // 2. إذا كانت القيمة رقماً عشرياً (تنسيق Excel الداخلي)
  if (typeof value === 'number') {
    const totalSeconds = Math.round(value * 24 * 3600);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`;
  }

  // 3. إذا كانت القيمة نصاً (مثل "08:30 AM" أو "13:00")
  if (typeof value === 'string') {
    let timeStr = value.trim();
    
    if (timeStr.toLowerCase().includes('am') || timeStr.toLowerCase().includes('pm')) {
      const parts = timeStr.split(/\s+/); // تقسيم النص بناءً على المسافات
      let [hours, minutes] = parts[0].split(':');
      const modifier = parts[1]?.toLowerCase();

      if (hours === '12') hours = '00';
      if (modifier === 'pm') hours = (parseInt(hours, 10) + 12).toString();
      return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}:00`;
    }

    if (timeStr.includes(':')) {
      const parts = timeStr.split(':');
      return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}:00`;
    }
  }

  return "00:00:00";
}
private convertTimeToDate(timeStr: string): Date {

  const [hours, minutes] = timeStr.split(':').map(Number);
  const date = new Date(1970, 0, 1);
  date.setHours(hours, minutes, 0, 0);
  return date;
}
async importExamsFromExcel(file: Express.Multer.File) {
 
  const workbook = xlsx.read(file.buffer, { type: 'buffer', cellDates: true });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const rawData = xlsx.utils.sheet_to_json(worksheet);
  
  const formattedExams = rawData.map((row: any) => {
    let examDate: Date;
    
    
    if (row.Date instanceof Date) {
      
      examDate = row.Date;
    } else if (typeof row.Date === 'number') {
      
      examDate = new Date(Math.round((row.Date - 25569) * 86400 * 1000));
    } else if (typeof row.Date === 'string') {
      
      examDate = new Date(row.Date);
    } else {
     
      examDate = new Date(); 
    }

   
    if (isNaN(examDate.getTime())) {
      examDate = new Date();
    }

    return {
      date: examDate, 
      
      heureDebut: this.convertTimeToDate(this.parseTime(row.Heure_Debut)),
      heureFin: this.convertTimeToDate(this.parseTime(row.Heure_Fin)),
      salle: row.Salle ? row.Salle.toString() : 'N/A',
      type: row.Type ? String(row.Type) : 'EMD', 
      situation: row.Situation ? row.Situation.toString() : '',
      specialite: row.Specialite || null,
      matiereId: parseInt(row.MatiereId),
    };
  }); 
  

  return await this.prisma.examen.createMany({
    data: formattedExams,
    skipDuplicates: true,
  });
}


async getStudentExams(studentId: string) {
  const student = await this.prisma.etudiant.findUnique({
    where: { auth_id: studentId },
    select: { situation: true, specialite: true }
  });

  if (!student) throw new NotFoundException('Étudiant non trouvé');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 1. جلب الامتحانات القادمة فقط (بما في ذلك اليوم)
  const exams = await this.prisma.examen.findMany({
    where: {
      situation: student.situation,
      type: 'EMD', 
      OR: [
        { specialite: student.specialite },
        { specialite: null } 
      ],
      date: {
        gte: today, // أكبر من أو يساوي اليوم
      },
    },
    include: {
      matiere: { select: { nom_matiere: true } }
    },
    orderBy: { date: 'asc' }
  });

  // 2. التحقق: إذا لم تكن هناك امتحانات قادمة، نرجع مصفوفة فارغة فوراً
  // هذا سيمنع ظهور الجدول في الواجهة الأمامية
  if (exams.length === 0) {
    return []; 
  }

  // 3. منطق التجميع حسب التاريخ (يبقى كما هو)
  const groupedExams = exams.reduce((acc: Record<string, any[]>, exam) => {
    const dateKey = new Date(exam.date).toLocaleDateString('en-CA');
    
    if (!acc[dateKey]) acc[dateKey] = [];

    acc[dateKey].push({
      id: exam.id,
      heureDebut: exam.heureDebut,
      heureFin: exam.heureFin,
      salle: exam.salle,
      nomMatiere: exam.matiere?.nom_matiere || 'Matière inconnue',
    });
    return acc;
  }, {});

  return Object.keys(groupedExams).map(date => ({
    date: date,
    examens: groupedExams[date]
  }));
}
async getStudentExamsRemplacement(studentId: string) {
  const student = await this.prisma.etudiant.findUnique({
    where: { auth_id: studentId },
    select: { situation: true, specialite: true }
  });

  if (!student) throw new NotFoundException('Étudiant non trouvé');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 1. جلب امتحانات الاستدراك القادمة فقط
  const exams = await this.prisma.examen.findMany({
    where: {
      situation: student.situation,
      type: 'REMPLACEMENT',
      OR: [
        { specialite: student.specialite },
        { specialite: null }
      ],
      date: {
        gte: today, // فلترة التواريخ المستقبلية فقط
      },
    },
    include: {
      matiere: { select: { nom_matiere: true } }
    },
    orderBy: { date: 'asc' }
  });

  // 2. التحقق: إذا انتهت كل امتحانات الاستدراك، لا نرسل بيانات الجدول
  if (exams.length === 0) {
    return [];
  }

  // 3. منطق التجميع حسب التاريخ
  const groupedRemplacements = exams.reduce((acc: Record<string, any[]>, item) => {
    const dateKey = new Date(item.date).toLocaleDateString('en-CA');
    
    if (!acc[dateKey]) acc[dateKey] = [];

    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const dayName = days[new Date(item.date).getDay()];

    acc[dateKey].push({
      id: item.id,
      jourNom: dayName,
      heureDebut: item.heureDebut,
      heureFin: item.heureFin,
      salle: item.salle,
      type: item.type,
      nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
    });
    return acc;
  }, {});

  // تحويل الكائن إلى مصفوفة مرتبة للـ Frontend
  return Object.keys(groupedRemplacements).map(date => ({
    date: date,
    remplacements: groupedRemplacements[date]
  }));
}
/////////emploi de prof////////
async getProfessorSchedule(authId: string) {
  const professor = await this.prisma.professeur.findUnique({
    where: { auth_id: authId },
    select: { nom: true, prenom: true }
  });

  if (!professor) {
    throw new NotFoundException("Enseignant non trouvé.");
  }

  const schedule = await this.prisma.emploi_du_temps.findMany({
    where: { professeurId: authId },
    include: {
      matiere: { select: { nom_matiere: true } }
    },
    orderBy: [
      { jour: 'asc' }, 
      { heureDebut: 'asc' } 
    ]
  });

  const daysOrder = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi'];

  // 1. تجميع الحصص حسب اليوم
  const groupedSchedule = schedule.reduce((acc, item) => {
    const day = item.jour;
    if (!acc[day]) acc[day] = [];

    acc[day].push({
      id: item.id,
      heureDebut: item.heureDebut,
      heureFin: item.heureFin,
      salle: item.salle,
      typeSeance: item.typeSeance,
      situation: item.situation,
      specialite: item.specialite,
      section: item.section,
      groupe: item.groupe,
      nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
    });
    return acc;
  }, {});

  // 2. التصفية: نقوم فقط بإرجاع الأيام التي تحتوي على حصص (seances.length > 0)
  return daysOrder
    .filter(day => groupedSchedule[day] && groupedSchedule[day].length > 0) // هذا السطر يحذف الأيام الفارغة
    .map(day => ({
      jour: day,
      seances: groupedSchedule[day],
      nomCompletProf: `${professor.nom} ${professor.prenom}`
    }));
}
async getProfessorExams(authId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const exams = await this.prisma.examen.findMany({
    where: {
      AND: [
        { type: "EMD" },
        { OR: [{ responsables: { has: authId } }, { surveillances: { has: authId } }] },
        { date: { gte: today } } // فلترة الامتحانات القادمة فقط
      ],
    },
    include: { matiere: { select: { nom_matiere: true } } },
    orderBy: { date: 'asc' }
  });

  // إذا لم توجد امتحانات مكلف بها في المستقبل، نرجع مصفوفة فارغة فوراً
  if (exams.length === 0) return [];

  return this.formatAndGroupActivities(exams, authId);
}

async getProfessorRemplacements(authId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const remplacements = await this.prisma.examen.findMany({
    where: {
      AND: [
        { type: "REMPLACEMENT" },
        { OR: [{ responsables: { has: authId } }, { surveillances: { has: authId } }] },
        { date: { gte: today } } // فلترة امتحانات الاستدراك القادمة فقط
      ],
    },
    include: { matiere: { select: { nom_matiere: true } } },
    orderBy: { date: 'asc' }
  });

  // إذا انتهت كل مهام الاستدراك، لا نرسل بيانات للجدول
  if (remplacements.length === 0) return [];

  return this.formatAndGroupActivities(remplacements, authId);
}

/**
 * دالة مساعدة مشتركة لتجنب تكرار الكود ومعالجة البيانات
 */
private async formatAndGroupActivities(activities: any[], authId: string) {
  if (activities.length === 0) return [];

  // 1. تحضير قاموس الأسماء (Optimization)
  const allInvolvedIds = [...new Set(activities.flatMap(e => [...e.responsables, ...e.surveillances]))];
  const profNamesMap = await this.prisma.professeur.findMany({
    where: { auth_id: { in: allInvolvedIds } },
    select: { auth_id: true, nom: true, prenom: true }
  });

  // تحديد النوع كـ Record<string, string> يمنع خطأ الـ Indexing
  const namesDict: Record<string, string> = {};
  profNamesMap.forEach(p => {
    namesDict[p.auth_id] = `M. ${p.nom} ${p.prenom}`;
  });

  // 2. منطق التجميع حسب التاريخ
  const grouped = activities.reduce((acc: Record<string, any[]>, item) => {
    // ✅ الحل الأفضل للتاريخ: 'en-CA' يعطي YYYY-MM-DD بالتوقيت المحلي (الجزائر)
    const dateKey = new Date(item.date).toLocaleDateString('en-CA');
    
    if (!acc[dateKey]) acc[dateKey] = [];

    acc[dateKey].push({
      id: item.id,
      heureDebut: item.heureDebut,
      heureFin: item.heureFin,
      matiere: item.matiere.nom_matiere,
      salle: item.salle,
      promo: item.situation,
      specialite: item.specialite,
      role: item.responsables.includes(authId) ? 'Responsable' : 'Surveillant',
      // ضمان أن id هو string وليس مصفوفة
      tousResponsables: item.responsables.map((id: string) => namesDict[id] || "Inconnu"),
      tousSurveillants: item.surveillances.map((id: string) => namesDict[id] || "Inconnu"),
    });
    return acc;
  }, {});

  // 3. تحويل النتيجة لمصفوفة مرتبة للـ Frontend
  return Object.keys(grouped).map(date => ({
    date: date,
    activites: grouped[date]
  }));
}
}

