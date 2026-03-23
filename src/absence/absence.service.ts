import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ModifierAppelDto } from './dto/create-absence.dto';

@Injectable()
export class AbsenceService {
  constructor(private prisma: PrismaService) {}

  async getAccueil(authId: string) {
  const student = await this.prisma.etudiant.findUnique({
    where: { auth_id: authId },
    select: {
      nom: true,
      prenom: true,
      groupe: true,
      situation: true,
      specialite: true,
    },
  });

  if (!student) throw new NotFoundException('Étudiant non trouvé');

  const today = new Date();
  const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const mois = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const dateFormatted = `${jours[today.getDay()]}, ${today.getDate()} ${mois[today.getMonth()]}`;

  // جلب المواد الخاصة بوضعية وتخصص الطالب
  const allMatieres = await this.prisma.matiere.findMany({
    where: {
      situation: student.situation,
      OR: [
        { specialite: { has: student.specialite } },
        { specialite: { isEmpty: true } }
      ]
    }
  });

  // جلب سجلات الغيابات والمبررات المقبولة (Valide أو EN_COURS حسب منطقك)
  const [absences, justificatifs] = await Promise.all([
    this.prisma.absence.findMany({
      where: { absences: { has: authId } }
    }),
    this.prisma.justificatif.findMany({
      where: {
        studentAuthId: authId,
        status: 'Valide' // تأكدي أن القيمة مطابقة لما في قاعدة البيانات (ربما VALIDE)
      }
    })
  ]);

  const taux_absence_par_module = allMatieres.map((matiere) => {
   
    const absencesMatiere = absences.filter((a) => a.matiereId === matiere.id);
    const absencesJustifieesRecords = absencesMatiere.filter(absRecord => {
      return justificatifs.some(j => {
        const dateAbs = new Date(absRecord.dateAbsence);
        const debut = new Date(j.dateAbsenceDebut);
        const fin = new Date(j.dateAbsenceFin);
        const isWithinRange = dateAbs >= debut && dateAbs <= fin;
        const isMatiereIncluded = j.matiereIds.includes(matiere.id);

        return isWithinRange && isMatiereIncluded;
      });
    });

    const totalAbsences = absencesMatiere.length;
    const absencesJustifiees = absencesJustifieesRecords.length;
    const totalSeancesMatiere = matiere.nombre_exclus || 5;

    return {
      matiere: matiere.nom_matiere,
      total_absences: totalAbsences,
      absences_justifiees: absencesJustifiees,
      taux_total: Math.round(((totalAbsences - absencesJustifiees) / totalSeancesMatiere) * 100),
      taux_justifie: Math.round((absencesJustifiees / totalSeancesMatiere) * 100),
    };
  });

  return {
    etudiant: {
      nom: student.nom,
      prenom: student.prenom,
      groupe: student.groupe,
      specialite: student.specialite,
    },
    date_aujourdhui: dateFormatted,
    taux_absence_par_module,
  };
}

  async getNiveaux(profAuthId: string) {
    const matieres = await this.prisma.matiere.findMany({
      where: {
        professors_auth_ids: {
          has: profAuthId,
        },
      },
      select: {
        situation: true,
      },
    });

    const niveauxUniques = new Set<string>();

    matieres.forEach(m => {
      if (m.situation && m.situation.trim() !== "") {
        niveauxUniques.add(m.situation.trim());
      }
    });

    const result = Array.from(niveauxUniques).sort();

    console.log('Liste des niveaux (Situations) pour le prof:', result);
    return result;
  }

  async getGroupesByNiveau(niveau: string, specialite: string | null) {
    const niveauDecoded = decodeURIComponent(niveau).trim();
    const specialiteDecoded = specialite ? decodeURIComponent(specialite).trim() : null;

    console.log(`Recherche groupes pour Niveau: ${niveauDecoded}, Spécialité: ${specialiteDecoded}`);

    const groupes = await this.prisma.etudiant.findMany({
      where: {
        situation: {
          equals: niveauDecoded,
          mode: 'insensitive',
        },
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
    const niveauDecoded = decodeURIComponent(niveau).trim();
    const specialiteDecoded = specialite ? decodeURIComponent(specialite).trim() : null;

    return this.prisma.etudiant.findMany({
      where: {
        situation: {
          equals: niveauDecoded,
          mode: 'insensitive',
        },
        specialite: specialiteDecoded
          ? { equals: specialiteDecoded, mode: 'insensitive' }
          : null,
        groupe: groupe,
      },
      select: {
        nom: true,
        prenom: true,
        auth_id: true,
        specialite: true,
        situation: true,
        groupe: true,
      },
      orderBy: [
        { nom: 'asc' },
      ],
    });
  }

  async enregistrerAppelGlobal(matiereId: number, dateStr: string, absents: string[], presents: string[], groupe: number, niveau: string, specialite: string | null,profAuthId:string) {
    const dateAbsence = new Date(dateStr);

    const totalAppel = absents.length + presents.length;

    const countEtudiantsGroupe = await this.prisma.etudiant.count({
      where: {
        AND: [
          { situation: niveau },
          { specialite: specialite },
          { groupe: groupe }
        ]
      }
    });

    if (totalAppel < countEtudiantsGroupe) {
      console.warn(`Attention: Seuls ${totalAppel} étudiants sur ${countEtudiantsGroupe} ont été marqués.`);
    }

    const duplicats = absents.filter(id => presents.includes(id));
    if (duplicats.length > 0) {
      throw new BadRequestException('Un étudiant ne peut pas être à la fois présent et absent');
    }

    return await this.prisma.absence.create({
      data: {
        matiereId: matiereId,
        dateAbsence: dateAbsence,
        absences: absents,
        presences: presents,
        situation: niveau,
        groupe: groupe,
        specialite: specialite,
        profAuthId: profAuthId,
      }
    });
  }

  async getListePourModification(
    matiereId: number,
    dateStr: string,
    niveau: string,
    specialite: string,
    groupe: number
  ) {
    const startDate = new Date(dateStr);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(dateStr);
    endDate.setHours(23, 59, 59, 999);

    const etudiants = await this.prisma.etudiant.findMany({
      where: {
        situation: niveau,
        specialite: specialite,
        groupe: Number(groupe)
      },
      select: { auth_id: true, nom: true, prenom: true }
    });

    const registre = await this.prisma.absence.findFirst({
      where: {
        matiereId: Number(matiereId),
        groupe: Number(groupe),
        situation: niveau,
        specialite: specialite,
        dateAbsence: {
          gte: startDate,
          lte: endDate
        }
      }
    });

    console.log('Registre trouvé:', registre ? 'Oui' : 'Non');

    return etudiants.map(etudiant => {
      let status = 'INDEFINI';

      if (registre) {
        const isAbsent = registre.absences.some(id => String(id) === String(etudiant.auth_id));
        const isPresent = registre.presences.some(id => String(id) === String(etudiant.auth_id));
        if (isAbsent) {
          status = 'A';
        } else if (isPresent) {
          status = 'P';
        }
      }

      return {
        authId: etudiant.auth_id,
        nomComplet: `${etudiant.nom} ${etudiant.prenom}`,
        status: status
      };
    });
  }

  async ModifierAppel(dto: ModifierAppelDto) {
    const dateObj = new Date(dto.dateStr);
    dateObj.setUTCHours(0, 0, 0, 0);

    return await this.prisma.absence.update({
      where: {
        matiereId_dateAbsence_groupe_situation_specialite: {
          matiereId: dto.matiereId,
          dateAbsence: dateObj,
          groupe: dto.groupe,
          situation: dto.niveau,
          specialite: dto.specialite
        }
      },
      data: {
        absences: dto.absents,
        presences: dto.presents,
      }
    });
  }

 async getEtudiantsAvecStatistiques(niveau: string, specialite: string, groupe: number, matiereId: number) {
  // 1. جلب قائمة الطلاب في هذا القسم
  const etudiants = await this.prisma.etudiant.findMany({
    where: { 
      situation: niveau,
      specialite: specialite,
      groupe: groupe 
    },
    select: { auth_id: true, nom: true, prenom: true }
  });

  // 2. جلب كل سجلات الغياب لهذه المادة وهذا القسم
  const allAbsenceRecords = await this.prisma.absence.findMany({
    where: { 
      matiereId: matiereId, 
      groupe: groupe,
      situation: niveau,
      specialite: specialite
    }
  });

  // 3. جلب المبررات المقبولة فقط لهؤلاء الطلاب وفي هذه المادة
  const validJustificatifs = await this.prisma.justificatif.findMany({
    where: {
      status: 'Valide',
      matiereIds: { has: matiereId } // جلب المبررات التي تشمل هذه المادة فقط
    }
  });

  // 4. حساب الإحصائيات لكل طالب
  return etudiants.map(student => {
    // تحديد الحصص التي تغيب فيها هذا الطالب تحديداً
    const sessionsOùIlEstAbsent = allAbsenceRecords.filter(record =>
      record.absences.includes(student.auth_id)
    );

    // حساب الغيابات المبررة بناءً على الفترة الزمنية والمادة
    const absencesJustifieesCount = sessionsOùIlEstAbsent.filter(session => {
      const dateAbsence = new Date(session.dateAbsence);

      return validJustificatifs.some(j => {
        const debut = new Date(j.dateAbsenceDebut);
        const fin = new Date(j.dateAbsenceFin);

        return (
          j.studentAuthId === student.auth_id && // المبرر يخص الطالب
          dateAbsence >= debut &&                // التاريخ ضمن الفترة
          dateAbsence <= fin
        );
      });
    }).length;

    return {
      nomComplet: `${student.nom} ${student.prenom}`,
      authId: student.auth_id,
      totalAbsences: sessionsOùIlEstAbsent.length,
      absencesJustifiees: absencesJustifieesCount,
      absencesNonJustifiees: sessionsOùIlEstAbsent.length - absencesJustifieesCount
    };
  });
}
}