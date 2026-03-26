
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
  const professor = await this.prisma.professeur.findUnique({
    where: { auth_id: profAuthId },
    select: { nom: true, prenom: true }
  });
  if (!professor) throw new NotFoundException("Enseignant non trouvé");
  const today = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
  // 1. جلب المواد التي يدرسها هذا الأستاذ
  const matieres = await this.prisma.matiere.findMany({
    where: { professors_auth_ids: { has: profAuthId } },
    select: { id: true, nom_matiere: true, situation: true, specialite: true },
  });

  // 2. جلب كل المبررات الصالحة مسبقاً (لتجنب جلبها داخل الحلقات)
  const validJustificatifs = await this.prisma.justificatif.findMany({
    where: { status: 'Valide' },
  });

  const statsFinales = [];

  for (const matiere of matieres) {
    // 3. تحديد المجموعات التي سجل فيها الأستاذ غيابات لهذه المادة
    const groupesPresents = await this.prisma.absence.groupBy({
      by: ['groupe', 'situation', 'specialite'],
      where: { matiereId: matiere.id, profAuthId: profAuthId },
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

      // 4. تحليل السجلات وحساب الغيابات المبررة بناءً على الفترة والمادة
      records.forEach(record => {
        const dateAbs = new Date(record.dateAbsence);
        totalAbsCount += record.absences.length;

        record.absences.forEach(studentId => {
          // التحقق من وجود مبرر يغطي هذا الطالب، هذا التاريخ، وهذه المادة
          const isJustified = validJustificatifs.some(j => 
            j.studentAuthId === studentId &&
            j.matiereIds.includes(matiere.id) &&
            dateAbs >= new Date(j.dateAbsenceDebut) &&
            dateAbs <= new Date(j.dateAbsenceFin)
          );
          
          if (isJustified) justifiedCount++;
        });
      });

      statsFinales.push({
        title: matiere.nom_matiere,
        level: gp.situation,
        specialite: gp.specialite || 'Général',
        group: `groupe ${gp.groupe < 10 ? '0' + gp.groupe : gp.groupe}`,
        // النسبة المئوية للغياب الكلي
        totalAbsence: totalPossibleAttendance > 0 ? Math.round((totalAbsCount / totalPossibleAttendance) * 100) : 0,
        // النسبة المئوية للغيابات المبررة من إجمالي الغيابات الممكنة
        justifiedAbsence: totalPossibleAttendance > 0 ? Math.round((justifiedCount / totalPossibleAttendance) * 100) : 0,
      });
    }
  }

  return {
    professorName: `M. ${professor.nom} ${professor.prenom}`,
    todayDate: today,
    statistics: statsFinales
  };
}

 // ════════════════════════════════════════════
  // SCOLARITÉ — PROFIL
  // ════════════════════════════════════════════
 
  async getScolariteProfile(authId: string) {
    const scolarite = await this.prisma.serviceScolarite.findFirst({
      where: { auth_id: authId },
      select: {
        nom: true,
        prenom: true,
        email: true,
        role: true,
        niveaux_autorises: true,
        cycle_responsable: true,
      },
    });
 
    if (!scolarite) throw new NotFoundException('Compte scolarité introuvable');
 
    return {
      nom_complet: `${scolarite.nom} ${scolarite.prenom}`,
      email: scolarite.email,
      role: 'Service de scolarité',
      etablissement: "École Supérieure d'Informatique – ESI",
      statut: 'Actif',
      niveaux_autorises: scolarite.niveaux_autorises,
      cycle_responsable: scolarite.cycle_responsable ?? 'TOUS',
    };
  }
}
}

