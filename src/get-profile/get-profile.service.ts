import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';

@Injectable()
export class GetProfileService {
  constructor(private prisma: PrismaService, private supabase: SupabaseService) {}

  async getStudentProfile(authId: string) {
    const student = await this.prisma.etudiant.findUnique({
      where: { auth_id: authId },
      select: {
        nom: true,
        prenom: true,
        photo_url: true,
        willaya_naiss: true,
        date_naissance: true,
        situation: true,
        groupe: true,
        specialite: true,
      },
    });

    if (!student) {
      throw new NotFoundException('Étudiant non trouvé dans la base de données');
    }

    return student;
  }

  async getProfProfile(authId: string) {
    const prof = await this.prisma.professeur.findUnique({
      where: { auth_id: authId },
      select: {
        nom: true,
        prenom: true,
        photo_url: true,
        willaya_naiss: true,
        date_naissance: true,
        description: true,
      },
    });

    if (!prof) {
      throw new NotFoundException('Professeur non trouvé dans la base de données');
    }

    return prof;
  }

  async getStatsDashboardProf(profAuthId: string) {
    const matieres = await this.prisma.matiere.findMany({
      where: {
        professors_auth_ids: { has: profAuthId },
      },
      select: { id: true, nom_matiere: true, situation: true, specialite: true },
    });

    const statsFinales = [];

    for (const matiere of matieres) {
      const whereClause: any = {
        matiereId: matiere.id,
        profAuthId: profAuthId,
      };

      const groupesPresents = await this.prisma.absence.groupBy({
        by: ['groupe', 'situation', 'specialite'],
        where: whereClause,
      });

      for (const gp of groupesPresents) {
        const records = await this.prisma.absence.findMany({
          where: {
            matiereId: matiere.id,
            groupe: gp.groupe,
            situation: gp.situation,
            specialite: gp.specialite,
            profAuthId: profAuthId,
          },
        });

        const studentCount = await this.prisma.etudiant.count({
          where: {
            groupe: gp.groupe,
            situation: gp.situation,
            specialite: gp.specialite,
          },
        });

        const totalPossibleAttendance = records.length * studentCount;
        let totalAbsCount = 0;
        let justifiedCount = 0;

        const validJustificatifs = await this.prisma.justificatif.findMany({
          where: { status: 'Valide' },
        });

        records.forEach(record => {
          totalAbsCount += record.absences.length;
          record.absences.forEach(studentId => {
            const isJustified = validJustificatifs.some(j =>
              j.studentAuthId === studentId &&
              j.dateAbsence.toDateString() === record.dateAbsence.toDateString()
            );
            if (isJustified) justifiedCount++;
          });
        });

        statsFinales.push({
          title: matiere.nom_matiere,
          level: gp.situation,
          specialite: gp.specialite || 'Général',
          group: `groupe ${gp.groupe < 10 ? '0' + gp.groupe : gp.groupe}`,
          totalAbsence: totalPossibleAttendance > 0 ? (totalAbsCount / totalPossibleAttendance) : 0,
          justifiedAbsence: totalPossibleAttendance > 0 ? (justifiedCount / totalPossibleAttendance) : 0,
        });
      }
    }

    return statsFinales;
  }
}

