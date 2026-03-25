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

  const exams = await this.prisma.examen.findMany({
    where: {
      situation: student.situation,
      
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

/////////emploi de prof////////
async getProfessorSchedule(authId: string) {

  const professor = await this.prisma.professeur.findUnique({
    where: { auth_id: authId },
    select: { id_prof: true, nom: true, prenom: true }
  });

  if (!professor) {
    throw new NotFoundException("Enseignant non trouvé pour cet identifiant.");
  }

 
  const schedule = await this.prisma.emploi_du_temps.findMany({
    where: {
      professeurId: professor.id_prof
    },
    include: {
      matiere: {
        select: {
          nom_matiere: true,
        }
      }
    },
    orderBy: [
      { jour: 'asc' }, // الترتيب حسب اليوم
      { heureDebut: 'asc' } // ثم حسب وقت البداية
    ]
  });


  const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi'];

  return schedule.map(item => ({
    id: item.id,
    jourNom: dayNames[item.jour] || 'Inconnu',
    jourIndex: item.jour,
    heureDebut: item.heureDebut,
    heureFin: item.heureFin,
    salle: item.salle,
    typeSeance: item.typeSeance,
    situation: item.situation,
    specialite: item.specialite,
    nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
    nomCompletProf: `${professor.nom} ${professor.prenom}`
  }));
}
// ════════════════════════════════════════════
// SCOLARITÉ
// ════════════════════════════════════════════

private async getNiveauxVisibles(authId: string): Promise<string[]> {
  const scolarite = await this.prisma.serviceScolarite.findFirst({
    where: { auth_id: authId },
    select: { niveaux_autorises: true, cycle_responsable: true },
  });
  if (!scolarite) throw new NotFoundException('Compte scolarité introuvable');

  const niveauxAutorises =
    scolarite.niveaux_autorises.length > 0
      ? scolarite.niveaux_autorises
      : await this.prisma.etudiant
          .findMany({
            select: { situation: true },
            distinct: ['situation'],
            where: { situation: { not: null } },
          })
          .then((e) => e.map((x) => x.situation as string));

  const cycleResponsable = scolarite.cycle_responsable;
  const cycleSuperieur = niveauxAutorises.filter((n) =>
    n.toLowerCase().includes('cs'),
  );
  const cyclePreparatoire = niveauxAutorises.filter(
    (n) => n.toLowerCase().includes('cpi') || n.toLowerCase().includes('cp'),
  );

  return cycleResponsable === 'SUPERIEUR'
    ? cycleSuperieur
    : cycleResponsable === 'PREPARATOIRE'
    ? cyclePreparatoire
    : niveauxAutorises;
}

private async getMatiereIds(situations: string[]): Promise<number[]> {
  if (situations.length === 0) return [];
  return this.prisma.matiere
    .findMany({
      where: { situation: { in: situations } },
      select: { id: true },
    })
    .then((m) => m.map((x) => x.id));
}

async getAllPlanning(authId: string) {
  // ✅ Auth + cycle automatique
  const niveauxVisibles = await this.getNiveauxVisibles(authId);

  const [emplois, examens] = await Promise.all([
    this.prisma.emploi_du_temps.findMany({
      where: { situation: { in: niveauxVisibles } },
      include: {
        matiere: { select: { nom_matiere: true } },
        professeur: { select: { nom: true, prenom: true } },
      },
      orderBy: [{ jour: 'asc' }, { heureDebut: 'asc' }],
    }),
    this.prisma.examen.findMany({
      where: { situation: { in: niveauxVisibles } },
      include: { matiere: { select: { nom_matiere: true } } },
      orderBy: { date: 'asc' },
    }),
  ]);

  // ✅ Groupement emploi du temps par créneau/jour
  const creneauxMap = new Map<string, any>();
  for (const e of emplois) {
    const creneau = `${new Date(e.heureDebut).toISOString()}_${new Date(e.heureFin).toISOString()}`;
    if (!creneauxMap.has(creneau)) {
      creneauxMap.set(creneau, {
        heureDebut: e.heureDebut,
        heureFin: e.heureFin,
        jours: {},
      });
    }
    const seance = creneauxMap.get(creneau);
    if (!seance.jours[e.jour]) seance.jours[e.jour] = [];
    seance.jours[e.jour].push({
      id: e.id,
      matiere: e.matiere?.nom_matiere ?? 'Inconnue',
      professeur: e.professeur
        ? `${e.professeur.nom} ${e.professeur.prenom}`
        : 'Non assigné',
      salle: e.salle,
      typeSeance: e.typeSeance,
      situation: e.situation,
      specialite: e.specialite,
      groupe: e.groupe,
    });
  }

  const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi'];

  const creneaux = Array.from(creneauxMap.values())
    .sort((a, b) =>
      new Date(a.heureDebut).getTime() - new Date(b.heureDebut).getTime(),
    )
    .map((c) => ({
      heureDebut: c.heureDebut,
      heureFin: c.heureFin,
      jours: jours.reduce((acc, jour) => {
        acc[jour] = c.jours[jour] ?? [];
        return acc;
      }, {} as Record<string, any[]>),
    }));

  return {
    niveaux_affiches: niveauxVisibles,  // ✅ ex: ['1CS','2CS','3CS'] ou ['1CPI','2CPI']
    emploi_du_temps: {
      jours,
      creneaux,
    },
    examens: examens.map((ex) => ({
      id: ex.id,
      date: ex.date,
      heureDebut: ex.heureDebut,
      heureFin: ex.heureFin,
      salle: ex.salle,
      type: ex.type,
      matiere: ex.matiere?.nom_matiere,
      situation: ex.situation,
      specialite: ex.specialite,
    })),
  };
}

async getPlanningByNiveau(
  authId: string,
  niveau?: string,
  type: 'emploi_du_temps' | 'examen' = 'emploi_du_temps',
) {
  const niveauxVisibles = await this.getNiveauxVisibles(authId);

  const niveauxCibles =
    niveau
      ? niveauxVisibles.includes(niveau)
        ? [niveau]
        : (() => { throw new NotFoundException('Accès refusé pour ce niveau'); })()
      : niveauxVisibles;

  if (type === 'emploi_du_temps') {
    const emplois = await this.prisma.emploi_du_temps.findMany({
      where: { situation: { in: niveauxCibles } },
      include: {
        matiere:    { select: { nom_matiere: true } },
        professeur: { select: { nom: true, prenom: true } },
      },
      orderBy: [{ jour: 'asc' }, { heureDebut: 'asc' }],
    });

    const creneauxMap = new Map<string, any>();

    for (const e of emplois) {
      const key = `${new Date(e.heureDebut).toISOString()}_${new Date(e.heureFin).toISOString()}`;

      if (!creneauxMap.has(key)) {
        creneauxMap.set(key, {
          heureDebut: e.heureDebut,
          heureFin:   e.heureFin,
          jours:      {},
        });
      }

      const seance = creneauxMap.get(key);
      if (!seance.jours[e.jour]) seance.jours[e.jour] = [];

      seance.jours[e.jour].push({
        id:         e.id,
        matiere:    e.matiere?.nom_matiere ?? 'Inconnue',
        professeur: e.professeur
          ? `${e.professeur.nom} ${e.professeur.prenom}`
          : 'Non assigné',
        salle:      e.salle,
        typeSeance: e.typeSeance,
        situation:  e.situation,
        specialite: e.specialite,
        groupe:     e.groupe,
      });
    }

    const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi'];

    const creneaux = Array.from(creneauxMap.values())
      .sort(
        (a, b) =>
          new Date(a.heureDebut).getTime() - new Date(b.heureDebut).getTime(),
      )
      .map((c) => ({
        heureDebut: c.heureDebut,
        heureFin:   c.heureFin,
        jours: jours.reduce((acc, jour) => {
          acc[jour] = c.jours[jour] ?? [];
          return acc;
        }, {} as Record<string, any[]>),
      }));

    return {
      niveau_filtre:    niveau ?? 'Tous',
      niveaux_affiches: niveauxCibles,
      type:             'emploi_du_temps',
      jours,
      creneaux,
    };
  }

  // type === 'examen'
  const examens = await this.prisma.examen.findMany({
    where:   { situation: { in: niveauxCibles } },
    include: { matiere: { select: { nom_matiere: true } } },
    orderBy: { date: 'asc' },
  });

  return {
    niveau_filtre:    niveau ?? 'Tous',
    niveaux_affiches: niveauxCibles,
    type:             'examen',
    examens: examens.map((ex) => ({
      id:         ex.id,
      date:       ex.date,
      heureDebut: ex.heureDebut,
      heureFin:   ex.heureFin,
      salle:      ex.salle,
      type:       ex.type,
      matiere:    ex.matiere?.nom_matiere ?? 'Inconnue',
      situation:  ex.situation,
      specialite: ex.specialite,
    })),
  };
}

}

