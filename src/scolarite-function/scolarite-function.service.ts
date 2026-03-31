import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateContactAdminScolariteDto, CreateScolariteFunctionDto } from './dto/create-scolarite-function.dto';
import { FilterEmploiDto,  UpdateScolariteFunctionDto } from './dto/update-scolarite-function.dto';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { UploadedFileInfo } from '../common/interfaces/uploaded-file.interface';
import * as fs from 'fs';
import * as path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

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
  dateGte?: Date,
  dateLt?: Date,
  authIds?: string[],
): Promise<number> {
  if (matiereIds.length === 0) return 0;

  const rows = await this.prisma.absence.findMany({
    where: {
      matiereId: { in: matiereIds },
      ...(dateGte || dateLt
        ? {
            dateAbsence: {
              ...(dateGte && { gte: dateGte }),
              ...(dateLt && { lt: dateLt }),
            },
          }
        : {}),
    },
    select: { absences: true },
  });

  return rows.reduce((total, row) => {
    if (authIds && authIds.length > 0) {
      return total + row.absences.filter((id) => authIds.includes(id)).length;
    }
    return total + row.absences.length;
  }, 0);
}

async getAbsencesDashboard(authId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const lastMonth = new Date(today);
  lastMonth.setMonth(lastMonth.getMonth() - 1);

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

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    absencesAujourdhui,
    absencesHier,
    totalAbsences,
    absencesMoisDernier,
    justificatifsEnAttente,
    matieres,
    etudiantsParNiveau,
  ] = await Promise.all([
    this.countAbsences(matiereIdsVisibles, today, undefined, authIdsVisibles),
    this.countAbsences(matiereIdsVisibles, yesterday, today, authIdsVisibles),
    this.countAbsences(matiereIdsVisibles, undefined, undefined, authIdsVisibles),
    this.countAbsences(matiereIdsVisibles, lastMonth, today, authIdsVisibles),
    // ✅ aujourd'hui seulement
    this.prisma.justificatif.count({
      where: {
        studentAuthId: { in: authIdsVisibles },
        status: 'En Attente',
        createdAt: { gte: today, lt: tomorrow },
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
        this.countAbsences(matiereIdsCycle, today, undefined, authIdsOnly),
        this.prisma.matiere.findMany({
          where: { situation: { in: niveauxCycle } },
          select: { nombre_exclus: true, situation: true },
        }),
        // ✅ valides aujourd'hui seulement
        this.prisma.justificatif.count({
          where: {
            studentAuthId: { in: authIdsOnly },
            status: 'Valide',
            createdAt: { gte: today, lt: tomorrow },
          },
        }),
        // ✅ en attente aujourd'hui seulement
        this.prisma.justificatif.count({
          where: {
            studentAuthId: { in: authIdsOnly },
            status: 'En Attente',
            createdAt: { gte: today, lt: tomorrow },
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
          this.countAbsences(matiereIdsNiv, today, undefined, authIdsNiv),
          // ✅ en attente aujourd'hui seulement
          this.prisma.justificatif.count({
            where: {
              studentAuthId: { in: authIdsNiv },
              status: 'En Attente',
              createdAt: { gte: today, lt: tomorrow },
            },
          }),
          // ✅ valides aujourd'hui seulement
          this.prisma.justificatif.count({
            where: {
              studentAuthId: { in: authIdsNiv },
              status: 'Valide',
              createdAt: { gte: today, lt: tomorrow },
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
        justificatifs_en_attente: justifNivEnAttente,  // ✅ aujourd'hui
        justificatifs_valides:    justifNivValides,    // ✅ aujourd'hui
      });
    }

    return {
      niveaux:                  niveauxCycle,
      nb_etudiants:             authIdsOnly.length,
      total_absences:           totalCycle,
      absences_aujourdhui:      aujourdhuiCycle,
      taux_absence:             `${tauxCycle}%`,
      justificatifs_valides:    justifValides,    // ✅ aujourd'hui
      justificatifs_en_attente: justifEnAttente,  // ✅ aujourd'hui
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
    justificatifs_en_attente: justificatifsEnAttente,  // ✅ aujourd'hui
    cycle_superieur:          statsSup,
    cycle_preparatoire:       statsPrepa,
  };
}

// ─── 2. GRAPHIQUE BARRES ──────────────────────────────────────────────────
async getGraphiqueAbsences(authId: string, niveau?: string) {
  const niveauxVisibles = await this.getNiveauxVisibles(authId);

  // ✅ Si niveau passé n'appartient pas aux niveaux autorisés → on l'ignore
  const niveauValide = niveau && niveauxVisibles.includes(niveau) ? niveau : null;
  const niveauxGraphique = niveauValide ? [niveauValide] : niveauxVisibles;

  const matiereIdsGraphique = await this.getMatiereIds(niveauxGraphique);

  if (matiereIdsGraphique.length === 0) {
    return {
      niveau_filtre:       niveauValide ?? 'Tous',  // ✅ null → 'Tous'
      niveaux_disponibles: niveauxVisibles,
      total_absences:      0,
      graphique_absences:  [],
    };
  }

  // ✅ Récupérer les authIds des étudiants des niveaux visibles uniquement
  const authIdsVisibles = await this.prisma.etudiant
    .findMany({
      where: { situation: { in: niveauxGraphique } },
      select: { auth_id: true },
    })
    .then((e) => e.map((x) => x.auth_id).filter((id): id is string => !!id));

  const absencesGroupees = await this.prisma.absence.groupBy({
    by: ['matiereId'],
    where: { matiereId: { in: matiereIdsGraphique } },
    _count: { _all: true },
    orderBy: { _count: { matiereId: 'desc' } },
  });

  // ✅ Filtrer les absences pour ne compter que les étudiants autorisés
  const absencesParMatiere: { matiereId: number; count: number }[] = [];
  for (const a of absencesGroupees) {
    const rows = await this.prisma.absence.findMany({
      where: { matiereId: a.matiereId },
      select: { absences: true },
    });
    const count = rows.reduce(
      (total, row) =>
        total + row.absences.filter((id) => authIdsVisibles.includes(id)).length,
      0,
    );
    if (count > 0) absencesParMatiere.push({ matiereId: a.matiereId, count });
  }

  // ✅ Trier par count desc
  absencesParMatiere.sort((a, b) => b.count - a.count);

  const totalAbsencesGraphique = absencesParMatiere.reduce((s, a) => s + a.count, 0);

  const graphiqueAbsences: { matiere: string; count: number; pourcentage: string }[] = [];
  for (const a of absencesParMatiere) {
    const matiere = await this.prisma.matiere.findUnique({
      where: { id: a.matiereId },
      select: { nom_matiere: true },
    });
    const pct =
      totalAbsencesGraphique > 0
        ? ((a.count / totalAbsencesGraphique) * 100).toFixed(1)
        : '0.0';
    graphiqueAbsences.push({
      matiere:     matiere?.nom_matiere ?? 'Inconnue',
      count:       a.count,
      pourcentage: `${pct}%`,
    });
  }

  return {
    niveau_filtre:       niveauValide ?? 'Tous',  // ✅ jamais un niveau non autorisé
    niveaux_disponibles: niveauxVisibles,          // ✅ toujours les niveaux du compte
    total_absences:      totalAbsencesGraphique,
    graphique_absences:  graphiqueAbsences,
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

    const fileUrls: string[] = [];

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

        fs.writeFileSync(filePath, buffer);
        fileUrls.push(`/uploads/contact/final/${filename}`);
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
        fileUrls,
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
          (j.status === 'Valide' || j.status === 'En Attente') &&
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
async validerJustificatif(id: number, commentaire?: string) {
  const j = await this.prisma.justificatif.findUnique({ where: { id } });
  if (!j) throw new NotFoundException('Justificatif introuvable');
  return this.prisma.justificatif.update({
    where: { id },
    data: {
      status: 'Valide',
      ...(commentaire !== undefined && { commentaire }),
    },
  });
}

// ─── Refuser ──────────────────────────────────────────────────────────────
async refuserJustificatif(id: number, commentaire?: string) {
  const j = await this.prisma.justificatif.findUnique({ where: { id } });
  if (!j) throw new NotFoundException('Justificatif introuvable');
  return this.prisma.justificatif.update({
    where: { id },
    data: {
      status: 'Refuse',
      ...(commentaire !== undefined && { commentaire }),
    },
  });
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

  for (const niveau of niveauxAutorises) {
    const emplois = await this.prisma.emploi_du_temps.findMany({
  where: { situation: niveau },
  select: {
    jour: true,
    heureDebut: true,
    heureFin: true,
    typeSeance: true,
    salle: true,
    situation: true,
    specialite: true,
    groupe: true,
    matiere: {
      select: { nom_matiere: true, coefficient: true },
    },
    professeur: {
      select: {
        nom: true,
        prenom: true,
      },
    },
  },
  orderBy: [{ jour: 'asc' }, { heureDebut: 'asc' }],
});

    const examens = await this.prisma.examen.findMany({
  where: { situation: niveau },  
  select: {
    date:          true,
    heureDebut:    true,
    heureFin:      true,
    salle:         true,
    type:          true,
    situation:     true,
    specialite:    true,
    responsables:  true,
    surveillances: true,
    matiere: {
      select: { id: true, nom_matiere: true, coefficient: true },
    },
  },
  orderBy: [{ date: 'asc' }, { heureDebut: 'asc' }],
});
    result[niveau] = {
      emploi_du_temps: this.groupEmploiBySpecAndDay(emplois),
      examens:         this.groupExamenBySpec(examens),
    };
  }

  return {
    agent: {
      nom:               agent.nom,
      prenom:            agent.prenom,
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

  for (const niveau of niveauxAutorises) {
    const examens = await this.prisma.examen.findMany({
      where: { situation: niveau },
      select: {
        id:            true,
        date:          true,
        heureDebut:    true,
        heureFin:      true,
        salle:         true,
        type:          true,
        situation:     true,
        specialite:    true,
        responsables:  true,
        surveillances: true,
        matiere: {
          select: { id: true, nom_matiere: true, coefficient: true },
        },
      },
      orderBy: [{ date: 'asc' }, { heureDebut: 'asc' }],
    });

    result[niveau] = this.groupExamenBySpec(examens);
  }

  return {
    agent: {
      nom:               agent.nom,
      prenom:            agent.prenom,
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
  
}
