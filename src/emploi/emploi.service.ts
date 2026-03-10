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
  jour: this.mapDayToNumber(row.Jour),
  heureDebut: row.Heure_Debut.toString(),
  heureFin: row.Heure_Fin.toString(),
  salle: row.Salle.toString(),
  situation: row.Situation.toString(),
  specialite: row.Specialite || null,
  matiereId: parseInt(row.MatiereId),
  professeurId: row.Id_Prof ? parseInt(row.Id_Prof) : null, 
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
    select: { situation: true, specialite: true, groupe: true }
  });

  if (!student) throw new NotFoundException('Étudiant non trouvé');

  const schedule = await this.prisma.emploi_du_temps.findMany({
    where: {
      situation: student.situation,
      OR: [
        { specialite: student.specialite },
        { specialite: null }
      ],
     
    },
    include: {
      matiere: {
        select: {
          nom_matiere: true,
        }
      },
      professeur: {
        select: {
          nom: true,
          prenom: true,
        }
      }
    },
    orderBy: { heureDebut: 'asc' }
  });
  return schedule.map(item => ({
    id: item.id,
    jour: item.jour,
    heureDebut: item.heureDebut,
    heureFin: item.heureFin,
    salle: item.salle,
    typeSeance: item.typeSeance,
    nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
    nomProfesseur: item.professeur 
      ? `${item.professeur.nom} ${item.professeur.prenom}`.trim() 
      : 'Enseignant non assigné'
    
  }));
}
////////////emploi examen//////////////
  // src/examen/examen.service.ts

async importExamsFromExcel(file: Express.Multer.File) {
  const workbook = xlsx.read(file.buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const rawData = xlsx.utils.sheet_to_json(worksheet);
  
  const formattedExams = rawData.map((row: any) => ({
    date: new Date(row.Date), 
    heureDebut: row.Heure_Debut.toString(),
    heureFin: row.Heure_Fin.toString(),
    salle: row.Salle.toString(),
    type: row.Type ? String(row.Type) : 'EMD', 
    situation: row.Situation.toString(),
    specialite: row.Specialite || null,
    matiereId: parseInt(row.MatiereId),
  }));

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

  const exams = await this.prisma.examen.findMany({
    where: {
      situation: student.situation,
      // 💡 إضافة الشرط هنا لفلترة نوع الامتحان
      type: 'EMD', 
      OR: [
        { specialite: student.specialite },
        { specialite: null } 
      ],
      date: {
        gte: today,
      },
    },
    include: {
      matiere: {
        select: {
          nom_matiere: true,
        }
      }
    },
    orderBy: { date: 'asc' }
  });

  const getDayName = (date: Date): string => {
    const days = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    return days[date.getDay()];
  };

  return exams.map(item => ({
    id: item.id,
    jour: getDayName(new Date(item.date)),
    date: item.date, 
    heureDebut: item.heureDebut,
    heureFin: item.heureFin,
    salle: item.salle,
    type: item.type,
    nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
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

  const exams = await this.prisma.examen.findMany({
    where: {
      situation: student.situation,
      // 💡 إضافة الشرط هنا لفلترة نوع الامتحان
      type: 'REMPLACEMENT',
      OR: [
        { specialite: student.specialite },
        { specialite: null }
      ],
      date: {
        gte: today,
      },
    },
    include: {
      matiere: {
        select: {
          nom_matiere: true,
        }
      }
    },
    orderBy: { date: 'asc' }
  });

  const getDayName = (date: Date): string => {
    const days = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    return days[date.getDay()];
  };

  return exams.map(item => ({
    id: item.id,
    jour: getDayName(new Date(item.date)),
    date: item.date,
    heureDebut: item.heureDebut,
    heureFin: item.heureFin,
    salle: item.salle,
    type: item.type,
    nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
  }));
}

  
}

