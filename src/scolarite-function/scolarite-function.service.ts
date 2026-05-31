import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, NotFoundException, HttpStatus  } from '@nestjs/common';
import { CreateContactAdminScolariteDto, CreateScolariteFunctionDto, ModifierAbsenceExamenDto } from './dto/create-scolarite-function.dto';
import { CreateAbsenceExamenDto, FilterEmploiDto,   RepondreContactDto,   UpdateScolariteFunctionDto } from './dto/update-scolarite-function.dto';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { UploadedFileInfo } from '../common/interfaces/uploaded-file.interface';
import * as fs from 'fs';
import * as path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import { Prisma } from '@prisma/client';
import { firebaseAdmin } from '../config/firebase.config';

// Niveaux qui utilisent des spécialités (cycle supérieur)
const NIVEAUX_AVEC_SPECIALITE = ['2CS', '3CS'];
@Injectable()
export class ScolariteFunctionService {
  supabasec: SupabaseClient
  constructor(private prisma: PrismaService, private supabase: SupabaseService) {
      this.supabasec = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_KEY
    );}

  // ─── 1. DASHBOARD PRINCIPAL (chargement initial) ──────────────────────────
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

private scaleVariation = (val: number): number => {
  const scaled = Math.round(val / 10);
  return Math.max(-100, Math.min(100, scaled));
};

private calcVariation(current: number, previous: number): number {
  if (previous > 0) {
    return this.scaleVariation(
      Math.round(((current - previous) / previous) * 100)
    );
  }
  return current > 0 ? 100 : 0;
}

private async countAbsences(
  matiereIds: number[],
  from?: Date,
  to?: Date,
  authIds?: string[],
): Promise<number> {
  // Les absences sont des séances, on compte les entrées dans le champ "absences" (StringNullableList)
  const seances = await this.prisma.absence.findMany({
    where: {
      matiereId: { in: matiereIds },
      ...(from || to
        ? {
            dateAbsence: {
              ...(from ? { gte: from } : {}),
              ...(to   ? { lt: to }   : {}),
            },
          }
        : {}),
    },
    select: { absences: true },
  });

  if (!authIds) {
    // Total de tous les étudiants absents dans toutes les séances
    return seances.reduce((sum, s) => sum + s.absences.length, 0);
  }

  // Compter uniquement les authIds visibles
  const authIdsSet = new Set(authIds);
  return seances.reduce(
    (sum, s) => sum + s.absences.filter((id) => authIdsSet.has(id)).length,
    0,
  );
}

async getAbsencesDashboard(authId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const lastMonth = new Date(today);
  lastMonth.setMonth(lastMonth.getMonth() - 1);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const scolarite = await this.prisma.serviceScolarite.findFirst({
    where: { auth_id: authId },
    select: { niveaux_autorises: true, nom: true, prenom: true, cycle_responsable: true },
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

  const cycleResponsable  = scolarite.cycle_responsable;
  const cycleSuperieur    = niveauxAutorises.filter((n) => n.toLowerCase().includes('cs'));
  const cyclePreparatoire = niveauxAutorises.filter((n) =>
    n.toLowerCase().includes('cpi') || n.toLowerCase().includes('cp')
  );
  const niveauxVisibles: string[] =
    cycleResponsable === 'SUPERIEUR'    ? cycleSuperieur    :
    cycleResponsable === 'PREPARATOIRE' ? cyclePreparatoire :
    niveauxAutorises;

  const [authIdsVisibles, matiereIdsVisibles] = await Promise.all([
    this.prisma.etudiant
      .findMany({ where: { situation: { in: niveauxVisibles } }, select: { auth_id: true } })
      .then((e) => e.map((x) => x.auth_id).filter((id): id is string => !!id)),
    this.getMatiereIds(niveauxVisibles),
  ]);

  const [
    absencesAujourdhui,
    absencesHier,
    totalAbsences,
    absencesMoisDernier,
    justificatifsEnAttente,
    matieres,
    etudiantsParNiveau,
  ] = await Promise.all([
    this.countAbsences(matiereIdsVisibles, today, tomorrow, authIdsVisibles),       // ✅ today → tomorrow
    this.countAbsences(matiereIdsVisibles, yesterday, today, authIdsVisibles),      // ✅ yesterday → today
    this.countAbsences(matiereIdsVisibles, undefined, undefined, authIdsVisibles),
    this.countAbsences(matiereIdsVisibles, lastMonth, today, authIdsVisibles),
    this.prisma.justificatif.count({
      where: {
        studentAuthId: { in: authIdsVisibles },
        status: 'En Attente',
      },
    }),
    this.prisma.matiere.findMany({
      where: { situation: { in: niveauxVisibles } },
      select: { nombre_exclus: true, situation: true },
    }),
    Promise.all(
      niveauxVisibles.map(async (niveau) => ({
        niveau,
        count: await this.prisma.etudiant.count({ where: { situation: niveau } }),
      }))
    ),
  ]);

  const nbEtudiantsMap = Object.fromEntries(etudiantsParNiveau.map((e) => [e.niveau, e.count]));
  const totalEtudiants = etudiantsParNiveau.reduce((sum, e) => sum + e.count, 0);

  const capaciteMax = niveauxVisibles.reduce((total, niveau) => {
    const matieresNiveau = matieres.filter((m) => m.situation === niveau);
    const nbEtudiants    = nbEtudiantsMap[niveau] ?? 0;
    const exclusNiveau   = matieresNiveau.reduce((sum, m) => sum + (m.nombre_exclus ?? 0), 0);
    return total + (nbEtudiants * exclusNiveau);
  }, 0);

  const tauxAbsenceGlobal = capaciteMax > 0
    ? parseFloat(((totalAbsences / capaciteMax) * 100).toFixed(1))
    : 0;

  const variationHier = this.calcVariation(absencesAujourdhui, absencesHier);
  const variationMois = this.calcVariation(totalAbsences, absencesMoisDernier);

  const getStatsCycle = async (niveauxCycle: string[]) => {
    if (niveauxCycle.length === 0) return null;

    const [etudiantsCycle, matiereIdsCycle] = await Promise.all([
      this.prisma.etudiant.findMany({
        where: { situation: { in: niveauxCycle } },
        select: { auth_id: true, situation: true },
      }),
      this.getMatiereIds(niveauxCycle),
    ]);

    const authIdsOnly = etudiantsCycle
      .map((x) => x.auth_id)
      .filter((id): id is string => !!id);
    if (authIdsOnly.length === 0) return null;

    const [totalCycle, aujourdhuiCycle, matieresCycle, justifValides, justifEnAttente] =
      await Promise.all([
        this.countAbsences(matiereIdsCycle, undefined, undefined, authIdsOnly),
        this.countAbsences(matiereIdsCycle, today, tomorrow, authIdsOnly),          // ✅ today → tomorrow
        this.prisma.matiere.findMany({
          where: { situation: { in: niveauxCycle } },
          select: { nombre_exclus: true, situation: true },
        }),
        this.prisma.justificatif.count({
          where: {
            studentAuthId: { in: authIdsOnly },
            status: 'Valide',
          },
        }),
        this.prisma.justificatif.count({
          where: {
            studentAuthId: { in: authIdsOnly },
            status: 'En Attente',
          },
        }),
      ]);

    const etudiantsParNiveauCycle = await Promise.all(
      niveauxCycle.map(async (niveau) => ({
        niveau,
        count: await this.prisma.etudiant.count({ where: { situation: niveau } }),
      }))
    );
    const nbEtudiantsMapCycle = Object.fromEntries(
      etudiantsParNiveauCycle.map((e) => [e.niveau, e.count])
    );

    const capaciteMaxCycle = niveauxCycle.reduce((total, niveau) => {
      const matieresNiveau = matieresCycle.filter((m) => m.situation === niveau);
      const nbEtudiants    = nbEtudiantsMapCycle[niveau] ?? 0;
      const exclusNiveau   = matieresNiveau.reduce((sum, m) => sum + (m.nombre_exclus ?? 0), 0);
      return total + (nbEtudiants * exclusNiveau);
    }, 0);

    const tauxCycle = capaciteMaxCycle > 0
      ? parseFloat(((totalCycle / capaciteMaxCycle) * 100).toFixed(1))
      : 0;

    const detailParNiveau: any[] = [];
    for (const niv of niveauxCycle) {
      const authIdsNiv = etudiantsCycle
        .filter((x) => x.situation === niv)
        .map((x) => x.auth_id as string)
        .filter(Boolean);

      if (authIdsNiv.length === 0) {
        detailParNiveau.push({
          niveau:                   niv,
          nb_etudiants:             0,
          total_absences:           0,
          absences_aujourdhui:      0,
          taux_absence:             '0%',
          justificatifs_en_attente: 0,
          justificatifs_valides:    0,
        });
        continue;
      }

      const matiereIdsNiv = await this.getMatiereIds([niv]);

      if (matiereIdsNiv.length === 0) {
        detailParNiveau.push({
          niveau:                   niv,
          nb_etudiants:             authIdsNiv.length,
          total_absences:           0,
          absences_aujourdhui:      0,
          taux_absence:             '0%',
          justificatifs_en_attente: 0,
          justificatifs_valides:    0,
        });
        continue;
      }

      const [totalNiv, aujourdhuiNiv, justifNivEnAttente, justifNivValides, matieresNiv] =
        await Promise.all([
          this.countAbsences(matiereIdsNiv, undefined, undefined, authIdsNiv),
          this.countAbsences(matiereIdsNiv, today, tomorrow, authIdsNiv),           // ✅ today → tomorrow
          this.prisma.justificatif.count({
            where: {
              studentAuthId: { in: authIdsNiv },
              status: 'En Attente',
            },
          }),
          this.prisma.justificatif.count({
            where: {
              studentAuthId: { in: authIdsNiv },
              status: 'Valide',
            },
          }),
          this.prisma.matiere.findMany({
            where: { situation: niv },
            select: { nombre_exclus: true },
          }),
        ]);

      const exclusNiv   = matieresNiv.reduce((sum, m) => sum + (m.nombre_exclus ?? 0), 0);
      const capaciteNiv = authIdsNiv.length * exclusNiv;
      const tauxNiv     = capaciteNiv > 0
        ? parseFloat(((totalNiv / capaciteNiv) * 100).toFixed(1))
        : 0;

      detailParNiveau.push({
        niveau:                   niv,
        nb_etudiants:             authIdsNiv.length,
        total_absences:           totalNiv,
        absences_aujourdhui:      aujourdhuiNiv,
        taux_absence:             `${tauxNiv}%`,
        justificatifs_en_attente: justifNivEnAttente,
        justificatifs_valides:    justifNivValides,
      });
    }

    return {
      niveaux:                  niveauxCycle,
      nb_etudiants:             authIdsOnly.length,
      total_absences:           totalCycle,
      absences_aujourdhui:      aujourdhuiCycle,
      taux_absence:             `${tauxCycle}%`,
      justificatifs_valides:    justifValides,
      justificatifs_en_attente: justifEnAttente,
      detail_par_niveau:        detailParNiveau,
    };
  };

  const statsSup   = cycleResponsable === 'SUPERIEUR'    || cycleResponsable === null
    ? await getStatsCycle(cycleSuperieur)    : null;
  const statsPrepa = cycleResponsable === 'PREPARATOIRE' || cycleResponsable === null
    ? await getStatsCycle(cyclePreparatoire) : null;

  return {
    utilisateur:              { nom: scolarite.nom, prenom: scolarite.prenom },
    cycle_responsable:        cycleResponsable ?? 'TOUS',
    niveaux_autorises:        niveauxVisibles,
    niveaux_superieur:        cycleSuperieur,
    niveaux_preparatoire:     cyclePreparatoire,
    total_etudiants:          totalEtudiants,
    absences_aujourdhui:      absencesAujourdhui,
    variation_hier:           `${variationHier >= 0 ? '+' : ''}${variationHier}% vs hier`,
    taux_absence_global:      `${tauxAbsenceGlobal}%`,
    variation_mois:           `${variationMois >= 0 ? '+' : ''}${variationMois}% vs mois dernier`,
    justificatifs_en_attente: justificatifsEnAttente,
    cycle_superieur:          statsSup,
    cycle_preparatoire:       statsPrepa,
  };
}

// ─── 2. GRAPHIQUE BARRES ──────────────────────────────────────────────────
async getGraphiqueAbsences(authId: string, niveau?: string) {
  const niveauxVisibles = await this.getNiveauxVisibles(authId);

  // ✅ Aucun niveau autorisé
  if (niveauxVisibles.length === 0) {
    return {
      niveau_filtre      : niveau ?? 'Tous',
      niveaux_disponibles: [],
      total_absences     : 0,
      graphique_absences : [],
    };
  }

  // ✅ Niveau demandé non autorisé → erreur explicite
  if (niveau && !niveauxVisibles.includes(niveau)) {
    throw new ForbiddenException(
      `Accès refusé : le niveau "${niveau}" ne fait pas partie de vos niveaux autorisés (${niveauxVisibles.join(', ')}).`,
    );
  }
  const niveauValide = niveau && niveauxVisibles.includes(niveau) ? niveau : null;
  const niveauxGraphique = niveauValide ? [niveauValide] : niveauxVisibles;

  // ✅ Étudiants du niveau filtré
  const authIdsVisibles = await this.prisma.etudiant
    .findMany({
      where: { situation: { in: niveauxGraphique } },
      select: { auth_id: true },
    })
    .then((e) => e.map((x) => x.auth_id).filter((id): id is string => !!id));

  // ✅ Matières filtrées selon le niveau sélectionné (ou toutes si pas de filtre)
  const matieresFiltrees = await this.prisma.matiere.findMany({
    where: niveauValide ? { situation: niveauValide } : undefined,
    select: { id: true, nom_matiere: true, situation: true },
  });

  // ✅ Retourner les matières avec count=0 si aucun étudiant visible
  if (authIdsVisibles.length === 0) {
    return {
      niveau_filtre: niveauValide ?? 'Tous',
      niveaux_disponibles: niveauxVisibles,
      total_absences: 0,
      graphique_absences: matieresFiltrees.map((m) => ({
        matiere: m.nom_matiere,
        count: 0,
        pourcentage: '0.0%',
      })),
    };
  }

  const absencesParMatiere: { matiereId: number; nom: string; count: number }[] = [];

  for (const matiere of matieresFiltrees) {
    const rows = await this.prisma.absence.findMany({
      where: { matiereId: matiere.id },
      select: { absences: true },
    });

    // ✅ Compter uniquement les absences des étudiants du niveau
    const count = rows.reduce(
      (total, row) =>
        total + row.absences.filter((id) => authIdsVisibles.includes(id)).length,
      0,
    );

    // ✅ Inclure la matière même si count = 0
    absencesParMatiere.push({ matiereId: matiere.id, nom: matiere.nom_matiere, count });
  }

  absencesParMatiere.sort((a, b) => b.count - a.count);

  const totalAbsencesGraphique = absencesParMatiere.reduce((s, a) => s + a.count, 0);

  const graphiqueAbsences = absencesParMatiere.map((a) => {
    const pct =
      totalAbsencesGraphique > 0
        ? ((a.count / totalAbsencesGraphique) * 100).toFixed(1)
        : '0.0';
    return {
      matiere: a.nom,
      count: a.count,
      pourcentage: `${pct}%`,
    };
  });

  return {
    niveau_filtre: niveauValide ?? 'Tous',
    niveaux_disponibles: niveauxVisibles,
    total_absences: totalAbsencesGraphique,
    graphique_absences: graphiqueAbsences,
  };
}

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

  const cycleLabel = scolarite.cycle_responsable
    ? scolarite.cycle_responsable.charAt(0).toUpperCase() +
      scolarite.cycle_responsable.slice(1).toLowerCase()
    : 'Tous';

  return {
    nom_complet: `${scolarite.prenom} ${scolarite.nom}`,
    email: scolarite.email,
    role: `Service de scolarité - Cycle ${cycleLabel}`,
    etablissement: "École Supérieure d'Informatique – ESI",
    statut: 'Actif',
    niveaux_autorises: scolarite.niveaux_autorises,
    cycle_responsable: scolarite.cycle_responsable ?? 'TOUS',
  };
}

// ════════════════════════════════════════════════════════════════
  //  UPLOAD / FICHIERS TEMPORAIRES
  // ════════════════════════════════════════════════════════════════

  // ─── 1. Upload temporaire ─────────────────────────────────────
  async uploadTempFiles(files: Express.Multer.File[]): Promise<UploadedFileInfo[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('Aucun fichier fourni');
    }

    const tempDir = './uploads/contact/temp';
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

    const results: UploadedFileInfo[] = [];

    for (const file of files) {
      const buffer = file.buffer;

      // ─── Magic bytes ───────────────────────────────────────────
      const isJpeg = buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
      const isPng  = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
      const isPdf  = buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46;

      if (!isJpeg && !isPng && !isPdf) {
        throw new BadRequestException(
          `Fichier "${file.originalname}" invalide (PDF/JPG/PNG uniquement)`,
        );
      }

      // ─── Écrire sur disque ─────────────────────────────────────
      const ext          = path.extname(file.originalname).toLowerCase();
      const filename     = `${uuidv4()}${ext}`;
      const filePath     = path.join(tempDir, filename);
      const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');

      fs.writeFileSync(filePath, buffer);

      results.push({
        filename,
        originalName,
        url: `/uploads/contact/temp/${filename}`,
        size: file.size,
        mimetype: file.mimetype,
      });
    }

    return results;
  }

  // ─── 2. Lister les fichiers temporaires ───────────────────────
  async listTempFiles(): Promise<UploadedFileInfo[]> {
    const tempDir = './uploads/contact/temp';

    if (!fs.existsSync(tempDir)) return [];

    const files = fs.readdirSync(tempDir);
    if (files.length === 0) return [];

    const mimeMap: Record<string, string> = {
      '.jpg':  'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png':  'image/png',
      '.pdf':  'application/pdf',
    };

    return files.map((filename) => {
      const filePath = path.join(tempDir, filename);
      const stats    = fs.statSync(filePath);
      const ext      = path.extname(filename).toLowerCase();

      return {
        filename,
        originalName: filename,
        url: `/uploads/contact/temp/${filename}`,
        size: stats.size,
        mimetype: mimeMap[ext] ?? 'application/octet-stream',
      };
    });
  }

  // ─── 3. Supprimer un fichier temporaire ───────────────────────
  async deleteTempFile(filename: string): Promise<{ message: string }> {
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      throw new BadRequestException('Nom de fichier invalide');
    }

    const filePath = path.join('./uploads/contact/temp', filename);

    if (!fs.existsSync(filePath)) {
      throw new NotFoundException('Fichier temporaire introuvable');
    }

    fs.unlinkSync(filePath);
    return { message: 'Fichier supprimé avec succès' };
  }

  // ─── 4. Vider le dossier temp ─────────────────────────────────
  async clearTempFolder(): Promise<void> {
    const tempDir = './uploads/contact/temp';
    if (!fs.existsSync(tempDir)) return;

    const files = fs.readdirSync(tempDir);
    for (const file of files) {
      fs.unlinkSync(path.join(tempDir, file));
    }
  }

   
  // ─── 6. Envoyer en une seule requête (upload + create) ────────
  async sendContact(
    files: Express.Multer.File[],
    sujet: string,
    description: string,
    authId: string,
  ): Promise<any> {
    const { senderName, role } = await this.getSenderInfo(authId);

    const finalDir = './uploads/contact/final';
    if (!fs.existsSync(finalDir)) fs.mkdirSync(finalDir, { recursive: true });

    

    // ─── Traiter chaque fichier ────────────────────────────────
    if (files && files.length > 0) {
      for (const file of files) {
        const buffer = file.buffer;

        // Magic bytes
        const isJpeg = buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
        const isPng  = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
        const isPdf  = buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46;

        if (!isJpeg && !isPng && !isPdf) {
          throw new BadRequestException(
            `Fichier "${file.originalname}" invalide (PDF/JPG/PNG uniquement)`,
          );
        }

        // ✅ Écrire directement dans /final
        const ext      = path.extname(file.originalname).toLowerCase();
        const filename = `${uuidv4()}${ext}`;
        const filePath = path.join(finalDir, filename);

       
      }
    }

    // ─── Sauvegarder en BDD ────────────────────────────────────
    const contact = await this.prisma.contact_admin.create({
  data: {
    sujet,
    description,
    senderName,
    authId,
    role,
    
    statut: 'non_lu',
    user  : role === 'admin'           ? 'admin'             :
            role === 'admin_scolarite' ? 'service scolarite' :
            role,  // ✅ garder le role tel quel si autre cas
  },
});

    return {
      message: "Message envoyé avec succès à l'admin",
      contact,
    };
  }

  // ════════════════════════════════════════════════════════════════
  //  HELPER
  // ════════════════════════════════════════════════════════════════

  private async getSenderInfo(authId: string): Promise<{ senderName: string; role: string }> {
    const scolarite = await this.prisma.serviceScolarite.findFirst({
      where: { auth_id: authId },
    });

    if (scolarite) {
      return {
        senderName: `${scolarite.prenom} ${scolarite.nom}`,
        role: scolarite.role,
      };
    }

    throw new NotFoundException('Utilisateur (ServiceScolarite) introuvable');
  }

  // ─── Graphique cercle ─────────────────────────────────────────────────────

async getGraphiqueJustification(authId: string, typeSeance?: string) {
  const typeSeancePropre = typeSeance?.trim() || undefined;
  const niveauxVisibles  = await this.getNiveauxVisibles(authId);
  const typeSeanceMap: Record<string, string[]> = {
    'EXAMEN':         ['EMD'],
    'SEANCE_NORMALE': ['Séance normal'],
  };
  const typeJustificationMap: Record<string, string[]> = {
    'EXAMEN':         ['EMD'],
    'SEANCE_NORMALE': ['Séance normal'],
  };
  const matiereIdsVisibles = await this.getMatiereIds(niveauxVisibles);
  if (matiereIdsVisibles.length === 0) return this.emptyGraphique(typeSeancePropre);

  const absencesRaw = await this.prisma.absence.findMany({
    where: {
      matiereId: { in: matiereIdsVisibles },
      ...(typeSeancePropre && typeSeanceMap[typeSeancePropre]
        ? { typeSeance: { in: typeSeanceMap[typeSeancePropre] } }
        : {}
      ),
    },
    select: {
      absences:    true,
      dateAbsence: true,
      typeSeance:  true, // ✅ AJOUT : pour vérifier la correspondance avec typeJustification
    },
  });

  const absencesParEtudiant = new Map<string, number>();
  for (const seance of absencesRaw) {
    for (const id of seance.absences) {
      if (!id) continue;
      absencesParEtudiant.set(id, (absencesParEtudiant.get(id) ?? 0) + 1);
    }
  }
  const totalAbsences = [...absencesParEtudiant.values()].reduce(
    (sum, count) => sum + count, 0,
  );
  if (totalAbsences === 0) return this.emptyGraphique(typeSeancePropre);
  const authIdsAbsents = [...absencesParEtudiant.keys()];

  const tousJustifs = await this.prisma.justificatif.findMany({
    where: {
      studentAuthId: { in: authIdsAbsents },
      ...(typeSeancePropre && typeJustificationMap[typeSeancePropre]
        ? { typeJustification: { in: typeJustificationMap[typeSeancePropre] } }
        : {}
      ),
    },
    select: {
      studentAuthId:     true,
      status:            true,
      dateAbsenceDebut:             true,
      dateAbsenceFin:               true,
      typeJustification: true, // ✅ AJOUT : pour vérifier la correspondance avec typeSeance
    },
  });

  const justifParEtudiant = new Map<
    string,
    { debut: Date; fin: Date; status: string; typeJustification: string }[]
  >();
  for (const j of tousJustifs) {
    if (!j.studentAuthId || !j.dateAbsenceDebut || !j.dateAbsenceFin) continue;
    const existing = justifParEtudiant.get(j.studentAuthId) ?? [];
    existing.push({
      debut:             new Date(j.dateAbsenceDebut),
      fin:               new Date(j.dateAbsenceFin),
      status:            j.status,
      typeJustification: j.typeJustification, // ✅ AJOUT
    });
    justifParEtudiant.set(j.studentAuthId, existing);
  }

  let totalJustifie    = 0;
  let totalNonJustifie = 0;

  for (const seance of absencesRaw) {
    const dateAbsence = new Date(seance.dateAbsence);

    // ✅ Types de justification acceptés pour ce typeSeance précis
    const typesJustifAcceptes: string[] | undefined =
      seance.typeSeance && typeJustificationMap[seance.typeSeance]
        ? typeJustificationMap[seance.typeSeance]
        : undefined;

    for (const id of seance.absences) {
      if (!id) continue;
      const justifs = justifParEtudiant.get(id) ?? [];

      const estJustifiee = justifs.some(
        (j) =>
          dateAbsence >= j.debut &&
          dateAbsence <= j.fin &&
          (j.status === 'Valide') &&
          // ✅ AJOUT : typeJustification doit correspondre au typeSeance de l'absence
          (!typesJustifAcceptes || typesJustifAcceptes.includes(j.typeJustification)),
      );

      if (estJustifiee) totalJustifie++;
      else              totalNonJustifie++;
    }
  }

  const pct = (val: number) => Math.round((val / totalAbsences) * 100);
  return {
    type_seance_filtre: typeSeancePropre ?? 'Tous',
    types_disponibles:  ['EXAMEN', 'SEANCE_NORMALE'],
    total_absences:     totalAbsences,
    total_justifie:     totalJustifie,
    total_non_justifie: totalNonJustifie,
    graphique_justification: {
      justifie:     pct(totalJustifie),
      non_justifie: pct(totalNonJustifie),
    },
  };
}

private emptyGraphique(typeSeance?: string) {
  return {
    type_seance_filtre:  typeSeance ?? 'Tous',
    types_disponibles:   ['EXAMEN', 'SEANCE_NORMALE'],
    total_absences:      0,
    total_justifie:      0,
    total_non_justifie:  0,
    graphique_justification: {
      justifie:     0,
      non_justifie: 0,
    },
  };
}

// ─── Tous les justificatifs (sans filtre) ────────────────────────────────
async getAllJustificatifs(authId: string) {
  const niveauxVisibles = await this.getNiveauxVisibles(authId);

  const etudiants = await this.prisma.etudiant.findMany({
    where: { situation: { in: niveauxVisibles } },
    select: {
      auth_id:   true,
      nom:       true,
      prenom:    true,
      situation: true,
      email:     true,
    },
  });

  const authIdsAutorises = etudiants
    .map((e) => e.auth_id)
    .filter((id): id is string => !!id);

  if (authIdsAutorises.length === 0) return [];

  const justificatifs = await this.prisma.justificatif.findMany({
    where: {
      studentAuthId: { in: authIdsAutorises },
      status: 'En Attente', // ← filtre ajouté
    },
    orderBy: { createdAt: 'desc' },
  });

  if (justificatifs.length === 0) return [];

  const allMatiereIds = [...new Set(justificatifs.flatMap((j) => j.matiereIds))];
  const matieres = await this.prisma.matiere.findMany({
    where: { id: { in: allMatiereIds } },
    select: { id: true, nom_matiere: true },
  });
  const matiereMap = new Map(matieres.map((m) => [m.id, m.nom_matiere]));

  return justificatifs.map((j) => {
    const etudiant = etudiants.find((e) => e.auth_id === j.studentAuthId);
    return {
      id:                 j.id,
      nom_etudiant:       etudiant ? `${etudiant.nom} ${etudiant.prenom}` : 'Inconnu',
      email:              etudiant?.email ?? null,
      niveau:             etudiant?.situation ?? null,
      modules:            j.matiereIds.map((id) => matiereMap.get(id) ?? `Matière #${id}`),
      date_absence_debut: j.dateAbsenceDebut,
      date_absence_fin:   j.dateAbsenceFin,
      date_soumission:    j.createdAt,
      type:               j.typeJustification,
      status:             j.status,
      commentaire:        j.commentaire ?? null,
    };
  });
}

async getJustificatifs(authId: string, search?: string) {
  const niveauxVisibles = await this.getNiveauxVisibles(authId);

  const etudiants = await this.prisma.etudiant.findMany({
    where: {
      situation: { in: niveauxVisibles },
      ...(search && {
        OR: [
          { nom:    { contains: search, mode: 'insensitive' } },
          { prenom: { contains: search, mode: 'insensitive' } },
          {
            AND: [
              { prenom: { contains: search.split(' ')[0],    mode: 'insensitive' } },
              { nom:    { contains: search.split(' ').pop(), mode: 'insensitive' } },
            ],
          },
          {
            AND: [
              { nom:    { contains: search.split(' ')[0],    mode: 'insensitive' } },
              { prenom: { contains: search.split(' ').pop(), mode: 'insensitive' } },
            ],
          },
        ],
      }),
    },
    select: {
      auth_id:   true,
      nom:       true,
      prenom:    true,
      situation: true,
      email:     true,
    },
  });

  const authIdsAutorises = etudiants
    .map((e) => e.auth_id)
    .filter((id): id is string => !!id);

  if (authIdsAutorises.length === 0) return [];

  const justificatifs = await this.prisma.justificatif.findMany({
    where: {
      studentAuthId: { in: authIdsAutorises },
      status: 'En Attente', // ← filtre ajouté
    },
    orderBy: { createdAt: 'desc' },
  });

  if (justificatifs.length === 0) return [];

  const allMatiereIds = [
    ...new Set(justificatifs.flatMap((j) => j.matiereIds)),
  ];
  const matieres = await this.prisma.matiere.findMany({
    where:  { id: { in: allMatiereIds } },
    select: { id: true, nom_matiere: true },
  });
  const matiereMap = new Map(matieres.map((m) => [m.id, m.nom_matiere]));

  return justificatifs.map((j) => {
    const etudiant = etudiants.find((e) => e.auth_id === j.studentAuthId);
    return {
      id:                 j.id,
      nom_etudiant:       etudiant
        ? `${etudiant.nom} ${etudiant.prenom}`
        : 'Inconnu',
      email:              etudiant?.email     ?? null,
      niveau:             etudiant?.situation ?? null,
      modules:            j.matiereIds.map(
        (id) => matiereMap.get(id) ?? `Matière #${id}`,
      ),
      date_absence_debut: j.dateAbsenceDebut,
      date_absence_fin:   j.dateAbsenceFin,
      date_soumission:    j.createdAt,
      type:               j.typeJustification,
      status:             j.status,
      commentaire:        j.commentaire ?? null,
    };
  });
}
// ─── Détail justificatif ──────────────────────────────────────────────────
async getJustificatifDetails(authId: string, id: number) {
  const niveauxVisibles = await this.getNiveauxVisibles(authId);

  const j = await this.prisma.justificatif.findUnique({ where: { id } });
  if (!j) throw new NotFoundException('Justificatif introuvable');

  const etudiant = await this.prisma.etudiant.findFirst({
    where: { auth_id: j.studentAuthId },
    select: {
      nom:       true,
      prenom:    true,
      email:     true,
      situation: true,
      maladeCr:  true,  // ✅ ajouté
    },
  });

  if (etudiant?.situation && !niveauxVisibles.includes(etudiant.situation)) {
    throw new NotFoundException('Accès refusé pour ce justificatif');
  }

  const matieres = await this.prisma.matiere.findMany({
    where: { id: { in: j.matiereIds } },
    select: { id: true, nom_matiere: true },
  });
  const nomsModules = matieres.map((m) => m.nom_matiere);

  return {
    id: j.id,
    etudiant: {
      nom_complet:      etudiant ? `${etudiant.prenom} ${etudiant.nom}` : 'Inconnu',
      email:            etudiant?.email     ?? null,
      niveau:           etudiant?.situation ?? null,
      maladie_chronique: etudiant?.maladeCr ?? false,  // ✅ ajouté : true | false
    },
    absence: {
      modules:            nomsModules,
      type:               j.typeJustification,
      date_absence_debut: j.dateAbsenceDebut,
      date_absence_fin:   j.dateAbsenceFin,
      date_soumission:    j.createdAt,
    },
    description:  j.raison,
    document_url: j.fileUrl,
    status:       j.status,
    commentaire:  j.commentaire ?? null,
  };
}

// ─── Valider ──────────────────────────────────────────────────────────────
async validerJustificatif(id: number, commentaire?: string, auth_sender?: string) {
  // 1. جلب التبرير بالكامل للاستعلام عن البيانات ومعرفة صاحب الـ auth_id
  const j = await this.prisma.justificatif.findUnique({ where: { id } });
  if (!j) throw new NotFoundException('Justificatif introuvable');

  // 2. تحديث حالة التبرير والتعليق في قاعدة البيانات
  const updatedJustificatif = await this.prisma.justificatif.update({
    where: { id },
    data: {
      status: 'Valide',
      ...(commentaire !== undefined && { commentaire }),
    },
  });

  // 3. صياغة نص الإشعار الموجه للطالب
  const notificationTitle = `✅ Justificatif Accepté`;
  let notificationContent = `Votre justificatif a été validé par l'administration.`;
  if (commentaire) {
    notificationContent += `\n💬 Commentaire: ${commentaire}`;
  }

  // 🌟 4. استخراج الـ UUID الخاص بالطالب مباشرة من السجل المسترجع (studentAuthId)
  const studentAuthId = j.studentAuthId; 

  if (studentAuthId) {
    // جلب التوكن الخاص بجهاز هذا الطالب بالتحديد
    const token = await this.getFcmToken(studentAuthId);

    if (token) {
      const fcmMessage = {
        notification: { 
          title: notificationTitle, 
          body: notificationContent 
        },
        token: token, // إرسال فردي مباشر لهاتف الطالب
        data: { 
          type: 'JUSTIFICATIF_STATUS', 
          justificatifId: id.toString(),
          status: 'Valide'
        },
      };

      try {
        await firebaseAdmin.messaging().send(fcmMessage);
        console.log(`🚀 Notification de validation envoyée au Device de l'étudiant: ${studentAuthId}`);
      } catch (fcmError) {
        console.error(`❌ Échec d'envoi FCM pour le justificatif ${id}:`, fcmError);
      }
    } else {
      console.warn(`⚠️ Aucun token FCM trouvé pour l'étudiant: ${studentAuthId}.`);
    }

    // 5. حفظ التنبيه في جدول Notification لكي يظهر في الـ Inbox داخل تطبيق الطلاب
    try {
      await this.prisma.notification.create({
        data: {
          title: notificationTitle,
          content: notificationContent,
          from: 'Service Administration',
          auth_sender: auth_sender || 'ADMIN_SYSTEM', // معرف الأدمن الذي وافق على التبرير
          targetSituation: 'DIRECT_MESSAGE',
          targetGroup: [], 
          isGlobal: false,
        },
      });
      console.log(`💾 Notification de validation sauvegardée en DB pour l'étudiant: ${studentAuthId}`);
    } catch (dbError) {
      console.error("Erreur lors de la sauvegarde de la notification en DB:", dbError);
    }
  }

  return updatedJustificatif;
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
// ─── Refuser ──────────────────────────────────────────────────────────────
async refuserJustificatif(id: number, commentaire?: string, auth_sender?: string) {
  // 1. جلب التبرير للتأكد من وجوده واستخراج الـ studentAuthId منه تلقائياً
  const j = await this.prisma.justificatif.findUnique({ where: { id } });
  if (!j) throw new NotFoundException('Justificatif introuvable');

  // 2. تحديث حالة التبرير إلى 'Refuse' والتعليق في قاعدة البيانات
  const updatedJustificatif = await this.prisma.justificatif.update({
    where: { id },
    data: {
      status: 'Refuse',
      ...(commentaire !== undefined && { commentaire }),
    },
  });

  // 3. صياغة نص إشعار الرفض الموجه للطالب
  const notificationTitle = `❌ Justificatif Refusé`;
  let notificationContent = `Votre justificatif a été refusé par l'administration.`;
  if (commentaire) {
    notificationContent += `\n💬 Motif: ${commentaire}`; // إضافة سبب الرفض إن وُجد
  }

  // 4. استخراج الـ UUID الخاص بالطالب من السجل المسترجع
  const studentAuthId = j.studentAuthId;

  if (studentAuthId) {
    // جلب التوكن الخاص بجهاز الطالب لإرسال الإشعار اللحظي
    const token = await this.getFcmToken(studentAuthId);

    if (token) {
      const fcmMessage = {
        notification: { 
          title: notificationTitle, 
          body: notificationContent 
        },
        token: token, // إرسال فردي مباشر لهاتف الطالب
        data: { 
          type: 'JUSTIFICATIF_STATUS', 
          justificatifId: id.toString(),
          status: 'Refuse'
        },
      };

      try {
        await firebaseAdmin.messaging().send(fcmMessage);
        console.log(`🚀 Notification de refus envoyée avec succès à l'étudiant: ${studentAuthId}`);
      } catch (fcmError) {
        console.error(`❌ Échec d'envoi FCM (Refus) pour le justificatif ${id}:`, fcmError);
      }
    } else {
      console.warn(`⚠️ Aucun token FCM trouvé pour l'étudiant: ${studentAuthId}.`);
    }

    // 5. حفظ التنبيه في جدول Notification لكي يظهر في الـ Inbox داخل تطبيق الطلاب دون أخطاء Type
    try {
      await this.prisma.notification.create({
        data: {
          title: notificationTitle,
          content: notificationContent,
          from: 'Service Administration',
          // تمرير المعرف الإجباري لـ auth_sender لتجنب خطأ ts(2322)
          auth_sender: auth_sender || 'ADMIN_SYSTEM_GENERATED', 
          targetSituation: 'DIRECT_MESSAGE',
          // تحديد نوع المصفوفة الفارغة كـ number[] لحل تعارض الأنواع
          targetGroup: [] as number[], 
          isGlobal: false,
        },
      });
      console.log(`💾 Notification de refus sauvegardée en DB pour l'étudiant: ${studentAuthId}`);
    } catch (dbError) {
      console.error("Erreur lors de la sauvegarde de la notification en DB:", dbError);
    }
  }

  return updatedJustificatif;
}

/**
   * Récupère le ServiceScolarite par son auth_id
   * et vérifie ses niveaux autorisés
   */
  private async getScolariteAgent(authId: string) {
    const agent = await this.prisma.serviceScolarite.findUnique({
      where: { auth_id: authId },
    });

    if (!agent) {
      throw new NotFoundException('Agent scolarité introuvable.');
    }

    if (!agent.niveaux_autorises || agent.niveaux_autorises.length === 0) {
      throw new ForbiddenException(
        "Aucun niveau autorisé pour cet agent scolarité.",
      );
    }

    return agent;
  }

  /**
   * Retourne les niveaux autorisés de l'agent scolarité
   */
  async getNiveauxAutorises(authId: string): Promise<string[]> {
    const agent = await this.getScolariteAgent(authId);
    return agent.niveaux_autorises;
  }

  /**
   * Retourne le planning (emploi du temps + examens) filtré
   * selon les droits de l'agent scolarité et les filtres optionnels
   */
  // ─── Tous les plannings (sans filtre) ────────────────────────────────────
async getAllPlanning(authId: string) {
  const agent = await this.getScolariteAgent(authId);
  const niveauxAutorises = agent.niveaux_autorises;
  const result: Record<string, any> = {};

  // ✅ Charger tous les profs une seule fois pour éviter N+1
  const tousLesProfesseurs = await this.prisma.professeur.findMany({
    select: {
      auth_id: true,
      nom    : true,
      prenom : true,
    },
  });

  // Map auth_id → { nom, prenom } pour lookup rapide
  const profMap = new Map(
    tousLesProfesseurs
      .filter((p) => p.auth_id)
      .map((p) => [p.auth_id as string, { nom: p.nom, prenom: p.prenom }]),
  );

  // Helper : convertir liste d'auth_ids en liste de noms
  const resolveProfs = (authIds: string[]): string[] =>
  authIds.map((id) => {
    const prof = profMap.get(id);
    return prof ? `${prof.nom} ${prof.prenom}` : id;
  });

  for (const niveau of niveauxAutorises) {
    const emplois = await this.prisma.emploi_du_temps.findMany({
      where  : { situation: niveau },
      select : {
        jour      : true,
        heureDebut: true,
        heureFin  : true,
        typeSeance: true,
        salle     : true,
        situation : true,
        specialite: true,
        groupe    : true,
        matiere   : { select: { nom_matiere: true, coefficient: true } },
        professeur: { select: { nom: true, prenom: true } },
      },
      orderBy: [{ jour: 'asc' }, { heureDebut: 'asc' }],
    });

    const examens = await this.prisma.examen.findMany({
      where  : { situation: niveau },
      select : {
        date         : true,
        heureDebut   : true,
        heureFin     : true,
        salle        : true,
        type         : true,
        situation    : true,
        specialite   : true,
        responsables : true,
        surveillances: true,
        matiere      : { select: { id: true, nom_matiere: true, coefficient: true } },
      },
      orderBy: [{ date: 'asc' }, { heureDebut: 'asc' }],
    });

    // ✅ Résoudre responsables et surveillances en noms
    const examensResolus = examens.map((examen) => ({
      ...examen,
      responsables : resolveProfs(examen.responsables),   // ✅ auth_ids → noms
      surveillances: resolveProfs(examen.surveillances),  // ✅ auth_ids → noms
    }));

    result[niveau] = {
      emploi_du_temps: this.groupEmploiBySpecAndDay(emplois),
      examens        : this.groupExamenBySpec(examensResolus),
    };
  }

  return {
    agent: {
      nom              : agent.nom,
      prenom           : agent.prenom,
      niveaux_autorises: niveauxAutorises,
      cycle_responsable: agent.cycle_responsable,
    },
    planning: result,
  };
}

// ✅ Examens — aucun filtre, tout retourner directement
async getExamens(authId: string) {
  const agent = await this.getScolariteAgent(authId);
  const niveauxAutorises = agent.niveaux_autorises;
  const result: Record<string, any> = {};

  // ✅ Charger tous les profs une seule fois
  const tousLesProfesseurs = await this.prisma.professeur.findMany({
    select: { auth_id: true, nom: true, prenom: true },
  });

  const profMap = new Map(
    tousLesProfesseurs
      .filter((p) => p.auth_id)
      .map((p) => [p.auth_id as string, { nom: p.nom, prenom: p.prenom }]),
  );

  const resolveProfs = (authIds: string[]): string[] =>
  authIds.map((id) => {
    const prof = profMap.get(id);
    return prof ? `${prof.nom} ${prof.prenom}` : id;
  });

  for (const niveau of niveauxAutorises) {
    const examens = await this.prisma.examen.findMany({
      where  : { situation: niveau },
      select : {
        id           : true,
        date         : true,
        heureDebut   : true,
        heureFin     : true,
        salle        : true,
        type         : true,
        situation    : true,
        specialite   : true,
        responsables : true,
        surveillances: true,
        matiere      : { select: { id: true, nom_matiere: true, coefficient: true } },
      },
      orderBy: [{ date: 'asc' }, { heureDebut: 'asc' }],
    });

    // ✅ Résoudre auth_ids → noms
    const examensResolus = examens.map((examen) => ({
      ...examen,
      responsables : resolveProfs(examen.responsables),
      surveillances: resolveProfs(examen.surveillances),
    }));

    result[niveau] = this.groupExamenBySpec(examensResolus);
  }

  return {
    agent: {
      nom              : agent.nom,
      prenom           : agent.prenom,
      niveaux_autorises: niveauxAutorises,
      cycle_responsable: agent.cycle_responsable,
    },
    examens: result,
  };
}

// ─────────────────────────────────────────────────────────────

// ✅ Emploi du temps — avec filtres niveau, specialite, semestre
async getEmploiDuTemps(authId: string, filters?: FilterEmploiDto) {
  const agent = await this.getScolariteAgent(authId);
  const niveauxAutorises = agent.niveaux_autorises;

  if (filters?.niveau && !niveauxAutorises.includes(filters.niveau)) {
    throw new ForbiddenException(
      `Vous n'êtes pas autorisé à accéder au niveau ${filters.niveau}.`,
    );
  }

  const niveauxCibles = filters?.niveau
    ? [filters.niveau.trim()]
    : niveauxAutorises;

  const specialite = filters?.specialite?.trim();
  const result: Record<string, any> = {};

  for (const niveau of niveauxCibles) {
    const where: any = {
      situation: niveau, // ✅ bon champ selon le schéma Prisma
    };

    if (specialite) {
      where.specialite = {
        equals: specialite,
        mode:   'insensitive',
      };
    }

    const emplois = await this.prisma.emploi_du_temps.findMany({
      where,
      select: {
        jour:       true,
        heureDebut: true,
        heureFin:   true,
        typeSeance: true,
        salle:      true,
        situation:  true,
        specialite: true,
        groupe:     true,
        section:    true,
        matiere: {
          select: { nom_matiere: true },
        },
        professeur: {
          select: { nom: true, prenom: true },
        },
      },
      orderBy: [{ jour: 'asc' }, { heureDebut: 'asc' }],
    });

    result[niveau] = this.groupEmploiBySpecAndDay(emplois);
  }

  return {
    agent: {
      nom:               agent.nom,
      prenom:            agent.prenom,
      niveaux_autorises: niveauxAutorises,
      cycle_responsable: agent.cycle_responsable,
    },
    filters_applied: {
      niveau:     filters?.niveau ?? 'tous',
      specialite: specialite      ?? 'toutes',
    },
    emploi_du_temps: result,
  };
}
  /**
   * Groupe les emplois du temps par spécialité puis par jour
   */
  private groupEmploiBySpecAndDay(emplois: any[]) {
    const grouped: Record<string, Record<string, any[]>> = {};

    for (const emploi of emplois) {
      const spec = emploi.specialite ?? 'COMMUN';
      const jour = emploi.jour;

      if (!grouped[spec]) grouped[spec] = {};
      if (!grouped[spec][jour]) grouped[spec][jour] = [];

      grouped[spec][jour].push(emploi);
    }

    return grouped;
  }

  /**
   * Groupe les examens par spécialité
   */
  private groupExamenBySpec(examens: any[]) {
    const grouped: Record<string, any[]> = {};

    for (const examen of examens) {
      const spec = examen.specialite ?? 'COMMUN';
      if (!grouped[spec]) grouped[spec] = [];
      grouped[spec].push(examen);
    }

    return grouped;
  }

  /**
   * Retourne uniquement les spécialités disponibles
   * pour les niveaux autorisés de l'agent
   */
  async getSpecialitesDisponibles(authId: string): Promise<Record<string, string[]>> {
    const agent = await this.getScolariteAgent(authId);
    const niveaux = agent.niveaux_autorises;
    const result: Record<string, string[]> = {};

    for (const niveau of niveaux) {
      const emplois = await this.prisma.emploi_du_temps.findMany({
        where: { situation: niveau, NOT: { specialite: null } },
        select: { specialite: true },
        distinct: ['specialite'],
      });

      result[niveau] = emplois
        .map((e) => e.specialite)
        .filter(Boolean) as string[];
    }

    return result;
  }
  
 private niveauUtiliseSpecialite(situation: string): boolean {
    return NIVEAUX_AVEC_SPECIALITE.includes(situation.toUpperCase());
  }

  // ─── Filtres disponibles ──────────────────────────────────────────────────

 async getFiltresExamen(authId: string) {
  const niveaux = await this.getNiveauxVisibles(authId);

  const examens = await this.prisma.examen.findMany({
    where  : { situation: { in: niveaux } },
    include: { matiere: true },
    orderBy: { date: 'asc' },
  });

  // ✅ Salles uniques
  const salles = [...new Set(examens.map((e) => e.salle))];

  // ✅ Dates uniques
  const dates = [
    ...new Set(examens.map((e) => e.date.toISOString().split('T')[0])),
  ];

  // ✅ Matières par niveau
  const matieresByNiveau: Record<string, { id: number; nom: string }[]> = {};
  for (const niv of niveaux) {
    const mats = examens
      .filter((e) => e.situation === niv)
      .map((e) => ({ id: e.matiereId, nom: e.matiere.nom_matiere }));
    matieresByNiveau[niv] = [
      ...new Map(mats.map((m) => [m.id, m])).values(),
    ];
  }

  // ✅ Spécialités par niveau
  // - Niveaux SANS spécialité (prépa) → []
  // - Niveaux AVEC spécialité (CS)    → liste des spécialités distinctes des examens
  const specialitesByNiveau: Record<string, string[]> = {};
  for (const niv of niveaux) {
    if (!this.niveauUtiliseSpecialite(niv)) {
      specialitesByNiveau[niv] = []; // prépa → pas de spécialité
      continue;
    }

    // Spécialités depuis les examens de ce niveau
    const specsExamen = [
      ...new Set(
        examens
          .filter((e) => e.situation === niv && e.specialite)
          .map((e) => e.specialite as string),
      ),
    ];

    // ✅ Compléter avec les spécialités des étudiants si manquantes dans examens
    const specsEtudiants = await this.prisma.etudiant
      .findMany({
        where : { situation: niv, specialite: { not: null } },
        select: { specialite: true },
        distinct: ['specialite'],
      })
      .then((r) => r.map((x) => x.specialite as string));

    // Union des deux sources, dédupliquée
    specialitesByNiveau[niv] = [
      ...new Set([...specsExamen, ...specsEtudiants]),
    ].sort();
  }

  return {
    niveaux,
    matieresByNiveau,
    specialitesByNiveau,  // ✅
    salles,
    dates,
  };
}

  // ─── Spécialités par niveau ───────────────────────────────────────────────

  async getSpecialitesBySituation(situation: string) {
    if (!this.niveauUtiliseSpecialite(situation)) {
      return { situation, utiliseSpecialite: false, specialites: [] };
    }

    const specs = await this.prisma.etudiant.findMany({
      where: {
        situation,
        specialite: { not: null },
      },
      select: { specialite: true },
      distinct: ['specialite'],
    });

    return {
      situation,
      utiliseSpecialite: true,
      specialites: specs.map((s) => s.specialite).filter(Boolean),
    };
  }

  // ─── Liste des étudiants pour un examen ──────────────────────────────────
async getEtudiantsPourExamen(
  authId    : string,
  situation : string,
  matiereId : number,
  salle     : string,
  dateStr   : string,
  specialite?: string,
  search?   : string,
) {
  const niveaux = await this.getNiveauxVisibles(authId);
  if (!niveaux.includes(situation)) {
    throw new ForbiddenException(`Vous n'avez pas accès au niveau ${situation}`);
  }
  
  // ✅ Vérification que l'examen se passe aujourd'hui
const aujourdHui = new Date().toISOString().substring(0, 10); // "YYYY-MM-DD"
if (dateStr !== aujourdHui) {
  throw new BadRequestException(
    `Cet examen est prévu le ${dateStr}, pas aujourd'hui (${aujourdHui})`,
  );
}

  const avecSpec = this.niveauUtiliseSpecialite(situation);
  if (avecSpec && !specialite) {
    throw new BadRequestException(`Le niveau ${situation} nécessite une spécialité`);
  }

  // ✅ FIX : séparer les deux requêtes au lieu du ternaire dans $queryRaw
  let examens: {
    id          : number;
    heureDebut  : Date;
    heureFin    : Date;
    date        : Date | string;
    salle       : string; 
    nom_matiere : string;
    responsables: string[];
    specialite  : string | null;
  }[];

  if (avecSpec && specialite) {
    examens = await this.prisma.$queryRaw<typeof examens>`
      SELECT e.id, e."heureDebut", e."heureFin",e.date, e.salle, m.nom_matiere,
             e.responsables, e.specialite
      FROM examen e
      JOIN matiere m ON m.id = e."matiere_id"
      WHERE e."matiere_id" = ${matiereId}
        AND e.salle        = ${salle}
        AND e.situation    = ${situation}
        AND e.specialite   = ${specialite}
      LIMIT 1
    `;
  } else {
    examens = await this.prisma.$queryRaw<typeof examens>`
      SELECT e.id, e."heureDebut", e."heureFin",e.date, e.salle, m.nom_matiere,
             e.responsables, e.specialite
      FROM examen e
      JOIN matiere m ON m.id = e."matiere_id"
      WHERE e."matiere_id" = ${matiereId}
        AND e.salle        = ${salle}
        AND e.situation    = ${situation}
      LIMIT 1
    `;
  }

  if (!examens.length) {
    throw new NotFoundException('Aucun examen trouvé avec ces critères');
  }

  const examen = examens[0];
  // Vérification 2 : date stockée en DB
  const dateExamenDB = typeof examen.date === 'string'
  ? examen.date.substring(0, 10)
  : new Date(examen.date).toISOString().substring(0, 10);

  if (dateExamenDB !== aujourdHui) {
    throw new BadRequestException(
    `La date de l'examen en base (${dateExamenDB}) ne correspond pas à aujourd'hui (${aujourdHui})`,
    );
  }
  const toHHMM = (d: Date | string): string => {
    const str = typeof d === 'string' ? d : d.toISOString();
    return str.substring(11, 16);
  };

  const heureDebutStr = toHHMM(examen.heureDebut);
  const heureFinStr   = toHHMM(examen.heureFin);

  const checkDejaValide = (absenceExistante: any) => {
    if (absenceExistante) {
      throw new HttpException(
        {
          statusCode: 409,
          message   : 'Cette feuille de présence a déjà été validée.',
          dejaValide: true,
        },
        HttpStatus.CONFLICT,
      );
    }
  };

  const salleExamen = await this.prisma.salleExamen.findFirst({
    where: {
      salleName : salle,
      situation,
      ...(avecSpec && specialite ? { specialite } : {}),
    },
  });

  const studentAuthIds: string[] =
    salleExamen?.studentAuthIds ??
    (avecSpec && specialite
      ? (
          await this.prisma.salleExamen.findFirst({
            where: { salleName: salle, situation },
          })
        )?.studentAuthIds ?? []
      : []);

  if (studentAuthIds.length === 0) {
    throw new NotFoundException(
      `Aucun étudiant affecté à la salle ${salle} pour ${situation}`,
    );
  }

  const buildResponse = (etudiants: any[], extra?: { message?: string }) => {
    const liste = etudiants.map((e, i) => ({
      num       : i + 1,
      auth_id   : e.auth_id,
      nom       : e.nom,
      prenom    : e.prenom,
      matricule : e.matricule,
      specialite: e.specialite,
      statut    : 'ABSENT',
    }));

    return {
      entete: `${situation}-${salle}-${examen.nom_matiere}`,
      examen: {
        id        : examen.id,
        matiere   : examen.nom_matiere,
        salle     : examen.salle,
        date      : dateStr,
        heureDebut: heureDebutStr,
        heureFin  : heureFinStr,
      },
      dejaValide: false,
      stats: {
        totalInscrits: liste.length,
        totalAbsents : 0,
      },
      etudiants: liste,
      ...(extra?.message ? { message: extra.message } : {}),
    };
  };

  // ✅ FIX : utiliser dateStr (date de l'examen) ici car on cherche l'absence liée à CET examen
  const absenceExistante = await this.prisma.absence.findFirst({
    where: {
      matiereId,
      situation,
      dateAbsence: {
        gte: new Date(`${dateStr}T00:00:00.000Z`),
        lte: new Date(`${dateStr}T23:59:59.999Z`),
      },
      typeSeance: 'EMD',
      heureDebut: heureDebutStr,
      groupe    : 0,
    },
  });

  checkDejaValide(absenceExistante);

  if (search?.trim()) {
    const terms = search.trim().split(/\s+/);
    let searchWhere: any = {};

    if (terms.length >= 2) {
      searchWhere = {
        OR: [
          {
            nom   : { contains: terms[0], mode: 'insensitive' },
            prenom: { contains: terms[1], mode: 'insensitive' },
          },
          {
            nom   : { contains: terms[1], mode: 'insensitive' },
            prenom: { contains: terms[0], mode: 'insensitive' },
          },
        ],
      };
    } else {
      searchWhere = {
        OR: [
          { nom   : { contains: terms[0], mode: 'insensitive' } },
          { prenom: { contains: terms[0], mode: 'insensitive' } },
        ],
      };
    }

    const etudiants = await this.prisma.etudiant.findMany({
      where: {
        auth_id: { in: studentAuthIds },
        ...searchWhere,
      },
      select : {
        auth_id   : true,
        nom       : true,
        prenom    : true,
        matricule : true,
        groupe    : true,
        specialite: true,
      },
      orderBy: [{ nom: 'asc' }, { prenom: 'asc' }],
    });

    if (etudiants.length === 0) {
      return buildResponse([], { message: `Aucun étudiant trouvé pour "${search}"` });
    }

    return buildResponse(etudiants);
  }

  const etudiants = await this.prisma.etudiant.findMany({
    where: { auth_id: { in: studentAuthIds } },
    select : {
      auth_id   : true,
      nom       : true,
      prenom    : true,
      matricule : true,
      groupe    : true,
      specialite: true,
    },
    orderBy: [{ nom: 'asc' }, { prenom: 'asc' }],
  });

  return buildResponse(etudiants);
}



  
async validerAbsencesExamen(authId: string, dto: CreateAbsenceExamenDto) {
  const { situation, examenId } = dto;

  // ✅ FIX : filtrer les strings vides / null des tableaux
  const absences = dto.absences.filter((id) => id && id.trim() !== '');
  const presences = dto.presences.filter((id) => id && id.trim() !== '');

  const niveaux = await this.getNiveauxVisibles(authId);
  if (!niveaux.includes(situation)) {
    throw new ForbiddenException(`Vous n'avez pas accès au niveau ${situation}`);
  }

  const examens = await this.prisma.$queryRaw<
    {
      id: number;
      matiereId: number;
      date: string;
      heureDebut: Date;
      situation: string;
      specialite: string | null;
      salle: string;
      responsables: string[];
    }[]
  >`
    SELECT 
      e.id,
      e."matiere_id" AS "matiereId",
      e.date::text AS date,
      e."heureDebut",
      e.situation,
      e.specialite,
      e.salle,
      e.responsables
    FROM examen e
    WHERE e.id = ${examenId}
    LIMIT 1
  `;

  if (!examens.length) throw new NotFoundException('Examen introuvable');

  const examen = examens[0];

  const toHHMM = (d: Date | string): string => {
    const str = typeof d === 'string' ? d : d.toISOString();
    return str.substring(11, 16);
  };

  const heureDebutStr = toHHMM(examen.heureDebut);
  const dateStr = examen.date;

  const profAuthId =
    examen.responsables && examen.responsables.length > 0
      ? examen.responsables[0]
      : authId;

  const existing = await this.prisma.absence.findFirst({
    where: {
      matiereId: examen.matiereId,
      situation,
      dateAbsence: {
        gte: new Date(`${dateStr}T00:00:00.000Z`),
        lte: new Date(`${dateStr}T23:59:59.999Z`),
      },
      typeSeance: 'EMD',
      heureDebut: heureDebutStr,
      groupe: 0,
    },
  });

  if (existing) {
    await this.prisma.absence.update({
      where: { id: existing.id },
      data: { absences, presences },  // ✅ déjà filtrés
    });
    return { message: 'Absences mises à jour avec succès', id: existing.id };
  }

  const created = await this.prisma.absence.create({
    data: {
      matiereId: examen.matiereId,
      situation,
      groupe: 0,
      dateAbsence: new Date(`${dateStr}T12:00:00.000Z`),
      heureDebut: heureDebutStr,
      typeSeance: 'EMD',
      absences,    // ✅ filtrés, plus de "" dedans
      presences,   // ✅ filtrés
      profAuthId,
      specialite: examen.specialite ?? null,
    },
  });

  return { message: 'Absences enregistrées avec succès', id: created.id };
}


// Service — getHistoriqueAbsencesExamenDuJour (aujourd'hui fixe, filtre salle)
async getHistoriqueAbsencesExamen(
  authId      : string,
  searchSalle?: string,
) {
  const niveaux = await this.getNiveauxVisibles(authId);

  // ✅ Bornes de aujourd'hui
  const today    = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const absences = await this.prisma.absence.findMany({
    where: {
      situation  : { in: niveaux },
      groupe     : 0,
      typeSeance : 'EMD',
      dateAbsence: {
        gte: today,    // ✅ >= aujourd'hui 00:00:00
        lt : tomorrow, // ✅ <  demain    00:00:00
      },
    },
    include: {
      matiere: { select: { nom_matiere: true } },
    },
    orderBy: { dateAbsence: 'desc' },
  });

  const rows = await Promise.all(
    absences.map(async (abs) => {
      const absDate = abs.dateAbsence.toISOString().split('T')[0];

      const examens = await this.prisma.$queryRaw<
          { id: number; salle: string }[]
          >`
          SELECT e.id, e.salle
          FROM examen e
          WHERE e."matiere_id" = ${abs.matiereId}
          AND e.situation    = ${abs.situation}
          AND e.date::text   = ${absDate}
          AND e."heureDebut" = ${abs.heureDebut}::time
            ${abs.specialite
            ? Prisma.sql`AND e.specialite = ${abs.specialite}`
            : Prisma.empty}
            LIMIT 1
          `;

      const heureDebutFormatted = abs.heureDebut?.substring(0, 5) ?? '00:00';

      return {
        absenceId : abs.id,
        examenId  : examens[0]?.id    ?? null,
        salle     : examens[0]?.salle ?? null,
        niveau    : abs.situation,
        module    : abs.matiere.nom_matiere,
        specialite: abs.specialite,
        typeSeance: abs.typeSeance,
        date      : absDate,
        heureDebut: heureDebutFormatted,
        effectif  : abs.absences.length + abs.presences.length,
        nbAbsents : abs.absences.length,
      };
    }),
  );

  // ✅ Filtre par salle
  const filtered = searchSalle?.trim()
    ? rows.filter((r) =>
        r.salle?.toLowerCase().includes(searchSalle.trim().toLowerCase()),
      )
    : rows;

  return {
    totalLignes  : filtered.length,
    totalInscrits: filtered.reduce((s, r) => s + r.effectif , 0),
    totalAbsents : filtered.reduce((s, r) => s + r.nbAbsents, 0),
    absences     : filtered,
  };
}

// ─── Recherche par étudiant (séparée) ────────────────────────────────────────
// Recherche par nom ET prénom combinés (ex: "Benali Youssef" ou "Youssef Benali")
async rechercherAbsencesExamenParEtudiant(
  authId: string,
  searchEtud: string,
  dateStr?: string,
) {
  const niveaux = await this.getNiveauxVisibles(authId);
  const today   = dateStr ?? new Date().toISOString().split('T')[0];

  const terms = searchEtud.trim().split(/\s+/); // ["Benali", "Youssef"] ou ["Benali"]

  // ✅ Construire le WHERE selon le nombre de mots saisis
  let whereEtudiant: any;

  if (terms.length >= 2) {
    // Deux mots : chercher (nom=term1 ET prénom=term2) OU (nom=term2 ET prénom=term1)
    whereEtudiant = {
      situation: { in: niveaux },
      OR: [
        {
          nom   : { contains: terms[0], mode: 'insensitive' },
          prenom: { contains: terms[1], mode: 'insensitive' },
        },
        {
          nom   : { contains: terms[1], mode: 'insensitive' },
          prenom: { contains: terms[0], mode: 'insensitive' },
        },
      ],
    };
  } else {
    // Un seul mot : chercher dans nom OU prénom
    whereEtudiant = {
      situation: { in: niveaux },
      OR: [
        { nom   : { contains: terms[0], mode: 'insensitive' } },
        { prenom: { contains: terms[0], mode: 'insensitive' } },
      ],
    };
  }

  const etudiants = await this.prisma.etudiant.findMany({
    where: whereEtudiant,
    select: {
      auth_id   : true,
      nom       : true,
      prenom    : true,
      matricule : true,
      situation : true,
      specialite: true,
    },
  });

  if (!etudiants.length) return { date: today, etudiants: [] };

  const result = await Promise.all(
    etudiants.map(async (etud) => {
      const absences = await this.prisma.absence.findMany({
        where: {
          situation : etud.situation,
          typeSeance: 'EMD',
          groupe    : 0,
          dateAbsence: {
            gte: new Date(`${today}T00:00:00.000Z`),
            lte: new Date(`${today}T23:59:59.999Z`),
          },
          absences: { has: etud.auth_id ?? '' },
        },
        include: {
          matiere: { select: { nom_matiere: true } },
        },
      });

      const seances = await Promise.all(
        absences.map(async (abs) => {
          const examens = await this.prisma.$queryRaw<{ salle: string }[]>`
            SELECT e.salle
            FROM examen e
            WHERE e."matiere_id" = ${abs.matiereId}
              AND e.situation    = ${abs.situation}
              AND e.date::text   = ${today}
              ${abs.specialite
                ? Prisma.sql`AND e.specialite = ${abs.specialite}`
                : Prisma.empty}
            LIMIT 1
          `;
          return {
            absenceId : abs.id,
            module    : abs.matiere.nom_matiere,
            salle     : examens[0]?.salle ?? '—',
            heureDebut: abs.heureDebut,
          };
        }),
      );

      return {
        auth_id   : etud.auth_id,
        nom       : etud.nom,
        prenom    : etud.prenom,
        matricule : etud.matricule,
        niveau    : etud.situation,
        specialite: etud.specialite,
        nbAbsences: seances.length,
        seances,
      };
    }),
  );

  return { date: today, etudiants: result };
}

async getEtudiantsPourModification(
  authId    : string,
  absenceId : number,
  search?   : string,
) {
  const niveaux = await this.getNiveauxVisibles(authId);

  const abs = await this.prisma.absence.findUnique({
    where  : { id: absenceId },
    include: { matiere: { select: { nom_matiere: true } } },
  });

  if (!abs) throw new NotFoundException('Absence introuvable');
  if (!niveaux.includes(abs.situation)) {
    throw new ForbiddenException(`Accès refusé au niveau ${abs.situation}`);
  }
  if (abs.typeSeance !== 'EMD') {
    throw new BadRequestException(
      `Cette fonction est réservée aux examens (EMD). TypeSeance reçu : ${abs.typeSeance}`,
    );
  }

  const absDate    = abs.dateAbsence.toISOString().split('T')[0];
  const absDateObj = new Date(absDate);
  const isEMD      = abs.typeSeance === 'EMD';

  // ─────────────────────────────────────────────────────────────
  // 1. EXAMEN
  // ─────────────────────────────────────────────────────────────
  const examen = await this.prisma.examen.findFirst({
    where: {
      matiereId : abs.matiereId,
      situation : abs.situation,
      date      : absDateObj,
      ...(abs.specialite ? { specialite: abs.specialite } : {}),
    },
  });

  const salle = examen?.salle ?? '—';

  // ─────────────────────────────────────────────────────────────
  // 2. SALLE EXAMEN (sans date)
  // ─────────────────────────────────────────────────────────────
  let studentAuthIds: string[] = [];

  if (isEMD && examen) {
    const salleExamen = await this.prisma.salleExamen.findFirst({
      where: {
        salleName : salle,
        situation : abs.situation,
        ...(abs.specialite ? { specialite: abs.specialite } : {}),
      },
    });

    studentAuthIds = salleExamen?.studentAuthIds ?? [];

    // Fallback sans spécialité (sans date)
    if (studentAuthIds.length === 0 && abs.specialite) {
      const fallback = await this.prisma.salleExamen.findFirst({
        where: {
          salleName : salle,
          situation : abs.situation,
        },
      });
      studentAuthIds = fallback?.studentAuthIds ?? [];
    }

    if (studentAuthIds.length === 0) {
      throw new NotFoundException(
        `Aucune affectation de salle trouvée pour "${salle}" ` +
        `(${abs.situation}${abs.specialite ? ' / ' + abs.specialite : ''}).` +
        ` Veuillez d'abord affecter les étudiants à cette salle.`,
      );
    }
  }

  // ─────────────────────────────────────────────────────────────
  // 3. BASE WHERE
  // ─────────────────────────────────────────────────────────────
  const baseWhere: Prisma.etudiantWhereInput =
    isEMD && studentAuthIds.length > 0
      ? { auth_id: { in: studentAuthIds } }
      : {
          situation : abs.situation,
          ...(abs.specialite ? { specialite: abs.specialite } : {}),
        };

  // ─────────────────────────────────────────────────────────────
  // 4. SEARCH WHERE
  // ─────────────────────────────────────────────────────────────
  const terms = search?.trim().split(/\s+/) ?? [];
  let searchWhere: Prisma.etudiantWhereInput = {};

  if (terms.length >= 2) {
    searchWhere = {
      OR: [
        {
          nom   : { contains: terms[0], mode: 'insensitive' },
          prenom: { contains: terms[1], mode: 'insensitive' },
        },
        {
          nom   : { contains: terms[1], mode: 'insensitive' },
          prenom: { contains: terms[0], mode: 'insensitive' },
        },
      ],
    };
  } else if (terms.length === 1) {
    searchWhere = {
      OR: [
        { nom   : { contains: terms[0], mode: 'insensitive' } },
        { prenom: { contains: terms[0], mode: 'insensitive' } },
      ],
    };
  }

  // ─────────────────────────────────────────────────────────────
  // 5. REQUÊTE ETUDIANTS
  // ─────────────────────────────────────────────────────────────
  const whereClause: Prisma.etudiantWhereInput =
    search?.trim()
      ? { AND: [baseWhere, searchWhere] }
      : baseWhere;

  const etudiants = await this.prisma.etudiant.findMany({
    where  : whereClause,
    select : {
      auth_id   : true,
      nom       : true,
      prenom    : true,
      matricule : true,
      specialite: true,
    },
    orderBy: [{ nom: 'asc' }, { prenom: 'asc' }],
  });

  // ─────────────────────────────────────────────────────────────
  // 6. MAPPING + STATS
  // ─────────────────────────────────────────────────────────────
  const liste = etudiants.map((e, index) => ({
    num       : index + 1,
    auth_id   : e.auth_id,
    nom       : e.nom,
    prenom    : e.prenom,
    matricule : e.matricule,
    specialite: e.specialite,
    statut    : abs.absences.includes(e.auth_id ?? '') ? 'ABSENT' : 'PRESENT',
  }));

  const base = {
    entete    : `${abs.situation}-${salle}-${abs.matiere.nom_matiere}`,
    absenceId : abs.id,
    examenId  : examen?.id ?? null,
    salle,
    niveau    : abs.situation,
    module    : abs.matiere.nom_matiere,
    specialite: abs.specialite,
    date      : absDate,
    heureDebut: abs.heureDebut,
    typeSeance: abs.typeSeance,
    stats: {
      totalInscrits: liste.length,
      totalAbsents : liste.filter((e) => e.statut === 'ABSENT').length,
    },
    etudiants: liste,
  };

  if (search?.trim() && liste.length === 0) {
    return { ...base, message: `Aucun étudiant trouvé pour "${search}"` };
  }

  return base;
}

 async modifierAbsencesExamen(
  authId: string,
  absenceId: number,
  dto: ModifierAbsenceExamenDto,
) {
  const absences = dto.absences.filter((id) => id && id.trim() !== '');
  const presences = dto.presences.filter((id) => id && id.trim() !== '');

  const niveaux = await this.getNiveauxVisibles(authId);

  const existing = await this.prisma.absence.findUnique({
    where: { id: absenceId },
  });

  if (!existing) throw new NotFoundException('Absence introuvable');
  if (!niveaux.includes(existing.situation)) {
    throw new ForbiddenException(`Accès refusé au niveau ${existing.situation}`);
  }
  if (existing.typeSeance !== 'EMD') {
    throw new BadRequestException('Cette absence n\'est pas de type EXAMEN');
  }

  const updated = await this.prisma.absence.update({
    where: { id: absenceId },
    data: { absences, presences },
  });

  return {
    message: 'Absence modifiée avec succès',
    id: updated.id,
    nbAbsents: absences.length,
  };
}

async getHistoriqueMessages(authId: string, search?: string) {
  const scolarite = await this.prisma.serviceScolarite.findFirst({
    where : { auth_id: authId },
    select: { id: true, nom: true, prenom: true },
  });
  if (!scolarite) throw new NotFoundException('Compte scolarité introuvable');

  const contacts = await this.prisma.$queryRaw<
    {
      id         : number;
      sujet      : string;
      description: string;
      senderName : string;
      auth_id    : string;
      role       : string | null;
     
      statut     : string;
      user       : string;
      createdAt  : Date;
    }[]
  >`
    SELECT id, sujet, description, "senderName", auth_id,
           COALESCE(role, 'admin')     AS role,
           
           COALESCE(statut, 'non_lu') AS statut,
           "user",
           "createdAt"
    FROM contact_admin
    WHERE "user" = 'admin'
    ORDER BY
      CASE WHEN COALESCE(statut, 'non_lu') = 'non_lu' THEN 0 ELSE 1 END,
      "createdAt" DESC
  `;

  const admins = await this.prisma.admin.findMany({
    select: { auth_id: true, nom: true, prenom: true },
  });
  const adminMap = new Map(
    admins
      .filter((a) => a.auth_id)
      .map((a) => [a.auth_id as string, { nom: a.nom, prenom: a.prenom }]),
  );

  let result = contacts.map((c) => {
    const admin = adminMap.get(c.auth_id);
    return {
      id         : c.id,
      nom        : admin?.nom    ?? c.senderName.split(' ')[0] ?? '',
      prenom     : admin?.prenom ?? c.senderName.split(' ')[1] ?? '',
      sujet      : c.sujet,
      description: c.description,
                  // ✅ fichiers joints directement
      statut     : c.statut,
      user       : c.user,
      createdAt  : c.createdAt,
    };
  });

  if (search?.trim()) {
    const terms = search.trim().toLowerCase().split(/\s+/);
    result = result.filter((r) => {
      const fullName = `${r.nom} ${r.prenom}`.toLowerCase();
      return terms.every((t) => fullName.includes(t));
    });
  }

  const nbNonLus = result.filter((r) => r.statut === 'non_lu').length;

  return {
    total   : result.length,
    nbNonLus,
    messages: result,
  };
}
// ─── Historique des messages reçus de l'admin ────────────────────────────────
async getHistoriqueMessagesAdmin(authId: string, search?: string) {
  const scolarite = await this.prisma.serviceScolarite.findFirst({
    where : { auth_id: authId },
    select: { id: true, nom: true, prenom: true },
  });
  if (!scolarite) throw new NotFoundException('Compte scolarité introuvable');

  const contacts = await this.prisma.$queryRaw<
    {
      id         : number;
      sujet      : string;
      description: string;
      senderName : string;
      auth_id    : string;
      role       : string | null;
      statut     : string;
      user       : string;
      createdAt  : Date;
    }[]
  >`
    SELECT id, sujet, description, "senderName", auth_id,
           COALESCE(role, 'admin')     AS role,
           
           COALESCE(statut, 'non_lu') AS statut,
           "user",
           "createdAt"
    FROM contact_admin
    WHERE "user" = 'admin'          -- ✅ messages envoyés par admin
    ORDER BY 
      CASE WHEN COALESCE(statut, 'non_lu') = 'non_lu' THEN 0 ELSE 1 END,
      "createdAt" DESC
  `;

  const admins = await this.prisma.admin.findMany({
    select: { auth_id: true, nom: true, prenom: true },
  });
  const adminMap = new Map(
    admins
      .filter((a) => a.auth_id)
      .map((a) => [a.auth_id as string, { nom: a.nom, prenom: a.prenom }]),
  );

  let result = contacts.map((c) => {
    const admin = adminMap.get(c.auth_id);
    return {
      id       : c.id,
      nom      : admin?.nom    ?? c.senderName.split(' ')[0] ?? '',
      prenom   : admin?.prenom ?? c.senderName.split(' ')[1] ?? '',
      sujet    : c.sujet,
      apercu   : c.description.length > 60
        ? c.description.substring(0, 60) + '.......'
        : c.description,
      statut   : c.statut,
      user     : c.user,
      createdAt: c.createdAt,
    };
  });

  if (search?.trim()) {
    const terms = search.trim().toLowerCase().split(/\s+/);
    result = result.filter((r) => {
      const fullName = `${r.nom} ${r.prenom}`.toLowerCase();
      return terms.every((t) => fullName.includes(t));
    });
  }

  const nbNonLus = result.filter((r) => r.statut === 'non_lu').length;

  return {
    total   : result.length,
    nbNonLus,
    messages: result,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
async getDetailMessageAdmin(authId: string, contactId: number) {
  const scolarite = await this.prisma.serviceScolarite.findFirst({
    where : { auth_id: authId },
    select: { id: true },
  });
  if (!scolarite) throw new NotFoundException('Compte scolarité introuvable');

  const contacts = await this.prisma.$queryRaw<
    {
      id         : number;
      sujet      : string;
      description: string;
      senderName : string;
      auth_id    : string;
      role       : string | null;
      
      statut     : string;
      user       : string;
      createdAt  : Date;
    }[]
  >`
    SELECT id, sujet, description, "senderName", auth_id,
           COALESCE(role, 'admin')     AS role,
           
           COALESCE(statut, 'non_lu') AS statut,
           "user",
           "createdAt"
    FROM contact_admin
    WHERE id     = ${contactId}
      AND "user" = 'admin'
    LIMIT 1
  `;

  if (!contacts.length) throw new NotFoundException('Message introuvable');

  const contact = contacts[0];

  // ✅ FIX : utiliser update Prisma standard
  if (contact.statut === 'non_lu') {
    await this.prisma.contact_admin.update({
      where: { id: Number(contactId) },
      data : { statut: 'LU' },
    });
  }

  const admin = await this.prisma.admin.findFirst({
    where : { auth_id: contact.auth_id },
    select: { nom: true, prenom: true },
  });

  return {
    id         : contact.id,
    nom        : admin?.nom    ?? contact.senderName,
    prenom     : admin?.prenom ?? '',
    sujet      : contact.sujet,
    description: contact.description,
    
    statut     : 'LU',
    user       : contact.user,
    createdAt  : contact.createdAt,
  };
}

// // ─────────────────────────────────────────────────────────────────────────────
// async repondreAdmin(
//   authId   : string,
//   contactId: number,
//   dto      : RepondreContactDto,
// ) {
//   const scolarite = await this.prisma.serviceScolarite.findFirst({
//     where : { auth_id: authId },
//     select: { nom: true, prenom: true, auth_id: true },
//   });
//   if (!scolarite) throw new NotFoundException('Compte scolarité introuvable');

//   // ✅ Vérifier que le message existe et appartient à un admin
//   const contacts = await this.prisma.$queryRaw<
//     { id: number }[]
//   >`
//     SELECT id FROM contact_admin 
//     WHERE id = ${contactId} 
//       AND "user" = 'admin'
//     LIMIT 1
//   `;
//   if (!contacts.length) throw new NotFoundException('Message introuvable');

//   // ✅ Créer la réponse avec user = 'service scolarite'
//   const reponse = await this.prisma.contact_admin.create({
//     data: {
//       sujet      : `RE: ${dto.titre}`,
//       description: dto.description,
//       senderName : `${scolarite.nom} ${scolarite.prenom}`,
//       authId     : scolarite.auth_id ?? authId,
//       role       : 'admin_scolarite',
//       fileUrls   : [],
//       statut     : 'non_lu',
//       user       : 'service scolarite',  // ✅
//     },
//   });

//   return {
//     message  : 'Réponse envoyée avec succès',
//     reponseId: reponse.id,
//   };
// }
}