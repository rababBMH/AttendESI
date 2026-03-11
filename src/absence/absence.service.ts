import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateAbsenceDto, FiltreAbsenceDto } from './dto/create-absence.dto';

@Injectable()
export class AbsenceService {
  constructor(private prisma: PrismaService) {}

  // ─── Accueil : taux absence par matière ───────────────────────────────────
  async getAccueil(authId: string) {

  const student = await this.prisma.etudiant.findUnique({
    where: { auth_id: authId },
    select: { nom: true, prenom: true, groupe: true },
  });

  if (!student) throw new NotFoundException('Étudiant non trouvé');


  const today = new Date();
  const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const mois = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
  ];
  const dateFormatted = `${jours[today.getDay()]}, ${today.getDate()} ${mois[today.getMonth()]}`;

  
  const absences = await this.prisma.absence.findMany({
    where: { authId },
    include: {
      matiere: true, 
    },
  });

  
  const justificatifs = await this.prisma.justificatif.findMany({
    where: { studentAuthId: authId,status: 'ACCEPTE' },
  });

  
  const matieresMap = new Map();
  absences.forEach((abs) => {
    if (!matieresMap.has(abs.matiereId)) {
      matieresMap.set(abs.matiereId, abs.matiere);
    }
  });

 
  const taux_absence_par_module = Array.from(matieresMap.values()).map((matiere) => {
    const absencesMatiere = absences.filter((a) => a.matiereId === matiere.id);
    const justifiesMatiere = justificatifs.filter((j) => j.matiere === matiere.nom_matiere);

    const totalAbsences = absencesMatiere.length;
    const absencesJustifiees = justifiesMatiere.length;
    
    
    const totalSeancesMatiere = matiere.nombre_exclus || 15; 

    const tauxTotal = Math.round((totalAbsences / totalSeancesMatiere) * 100);
    const tauxJustifie = Math.round((absencesJustifiees / totalSeancesMatiere) * 100);

    return {
      matiere: matiere.nom_matiere,
      total_absences: totalAbsences,
      absences_justifiees: absencesJustifiees,
      taux_total: tauxTotal,        // يمثل إجمالي الغياب (البار الرمادي)
      taux_justifie: tauxJustifie,  // يمثل الجزء المبرر (البار الأزرق فوق الرمادي)
      // المعيار: إذا تجاوز الغياب 25% من حصص المادة (حسب نظام ESI-SBA)
      critique: totalAbsences >= Math.ceil(totalSeancesMatiere * 0.25),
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

  // ─── Prof : niveaux disponibles ───────────────────────────────────────────
async getNiveaux() {
  const etudiants = await this.prisma.etudiant.findMany({
    select: { specialite: true },
    distinct: ['specialite'],
    where: { specialite: { not: null } },
  });
  console.log('niveaux trouvés:', etudiants); // ✅ log
  return etudiants.map((e) => e.specialite);
}

// ─── Prof : groupes par niveau ────────────────────────────────────────────
async getGroupesByNiveau(niveau: string) {
  const niveauDecoded = decodeURIComponent(niveau).trim(); // ✅ décoder
  console.log('niveau decoded:', niveauDecoded);

  const groupes = await this.prisma.etudiant.findMany({
    select: { groupe: true },
    distinct: ['groupe'],
    where: {
      specialite: {
        equals: niveauDecoded,
        mode: 'insensitive', // ✅ ignorer majuscules/minuscules
      },
    },
    orderBy: { groupe: 'asc' },
  });

  console.log('groupes:', groupes);
  return groupes.map((e) => e.groupe);
}

// ─── Prof : matières par groupe ───────────────────────────────────────────
async getMatieresByGroupe(groupe: number) {
  const etudiant = await this.prisma.etudiant.findFirst({
    where: { groupe },
    select: { specialite: true },
  });

  console.log('specialite etudiant:', etudiant?.specialite);
  if (!etudiant?.specialite) return [];

  // ✅ cherche '2CS' dans array specialite de matiere
  return this.prisma.matiere.findMany({
    where: {
      specialite: { has: etudiant.specialite },
    },
    select: { id: true, nom_matiere: true },
    orderBy: { nom_matiere: 'asc' },
  });
}

  async getEtudiantsByGroupe(groupe: number) {
    return this.prisma.etudiant.findMany({
      where: { groupe },
      select: {
        id: true,
        nom: true,
        prenom: true,
        auth_id: true,
        specialite: true,
        groupe: true,
      },
      orderBy: { nom: 'asc' },
    });
  }

  async marquerAbsences(
    dto: FiltreAbsenceDto,
    absences: { authId: string; present: boolean }[],
  ) {
    const absents = absences.filter((a) => !a.present);

    const created = await Promise.all(
      absents.map((a) =>
        this.prisma.absence.create({
          data: {
            matiereId: dto.matiereId,
            dateAbsence: new Date(dto.dateAbsence),
            authId: a.authId,
          },
        }),
      ),
    );

    return {
      message: `${created.length} absence(s) enregistrée(s)`,
      absences: created,
    };
  }

  async getListeAbsencesParGroupe(groupe: number, matiereId: number) {
    const etudiants = await this.prisma.etudiant.findMany({
      where: { groupe },
      select: { id: true, nom: true, prenom: true, auth_id: true },
      orderBy: { nom: 'asc' },
    });

    return Promise.all(
      etudiants.map(async (etudiant) => {
        const totalAbsences = await this.prisma.absence.count({
          where: { authId: etudiant.auth_id, matiereId },
        });

        const matiere = await this.prisma.matiere.findUnique({
          where: { id: matiereId },
          select: { nom_matiere: true },
        });

        const absencesJustifiees = await this.prisma.justificatif.count({
          where: {
            studentAuthId: etudiant.auth_id,
            matiere: matiere?.nom_matiere,
            status: 'ACCEPTE',
          },
        });

        return {
          id: etudiant.id,
          nom: etudiant.nom,
          prenom: etudiant.prenom,
          auth_id: etudiant.auth_id,
          total_absences: totalAbsences,
          absences_justifiees: absencesJustifiees,
        };
      }),
    );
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