import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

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
}