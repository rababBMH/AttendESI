import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateJustificatifDto } from './dto/create-justificatif.dto';
import { UpdateJustificatifDto } from './dto/update-justificatif.dto';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PrismaService } from '../prisma.service'
@Injectable()
export class SupabaseServiceJ {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
  }

  async uploadFile(file: Express.Multer.File, bucket: string): Promise<string> {
    const fileExt = file.originalname.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `justificatifs/${fileName}`;

    const { data, error } = await this.supabase.storage
      .from(bucket)
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false
      });

    if (error) throw new Error(`Supabase upload error: ${error.message}`);
    const { data: urlData } = this.supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  }
}

@Injectable()
export class JustificatifsService {
  private supabase: SupabaseClient;

  constructor(private prisma: PrismaService) {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_KEY
    );
  }


  async uploadFileToStorage(file: Express.Multer.File, bucket: string): Promise<string> {
    const fileExt = file.originalname.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `justificatifs/${fileName}`;

    const { error } = await this.supabase.storage
      .from(bucket)
      .upload(filePath, file.buffer, { contentType: file.mimetype });

    if (error) throw new Error(`Supabase upload error: ${error.message}`);

    const { data: urlData } = this.supabase.storage.from(bucket).getPublicUrl(filePath);
    return urlData.publicUrl;
  }

  
  async submitJustificatif(dto: any, fileUrl: string, authId: string) {
    return await this.prisma.justificatif.create({
      data: {
        matiere: dto.matiere,
        dateAbsence: new Date(dto.dateAbsence),
        typeJustification: dto.typeJustification,
        raison: dto.raison,
        status: "En Attente",
        fileUrl: fileUrl,
        studentAuthId: authId, 
      },
    });
  }

  // src/justificatifs/justificatifs.service.ts


// src/justificatifs/justificatifs.service.ts

async updateJustificatif(id: number, dto: any, authId: string,fileUrl: string,) {
  
  const justificatif = await this.prisma.justificatif.findFirst({
    where: { id, studentAuthId: authId }, 
  });

  if (!justificatif) {
    throw new Error('Justificatif non trouvé ou accès non autorisé');
  }

  return await this.prisma.justificatif.update({
    where: { id }, 
    data: {
      matiere: dto.matiere,
      raison: dto.raison,
      typeJustification: dto.typeJustification, 
      dateAbsence: dto.dateAbsence ? new Date(dto.dateAbsence) : undefined,
      status:"En Attente",
      fileUrl:fileUrl
    },
  });
}


async deleteJustificatif(id: number, authId: string) {
  const justificatif = await this.prisma.justificatif.findFirst({
    where: { id, studentAuthId: authId },
  });

  if (!justificatif) {
    throw new Error('Impossible de supprimer : justificatif introuvable');
  }

  return await this.prisma.justificatif.delete({
    where: { id },
  });
}

// src/justificatifs/justificatifs.service.ts

async findByStudent(authId: string) {
  return await this.prisma.justificatif.findMany({
    where: {
      studentAuthId: authId, 
    },
    orderBy: {
      createdAt: 'desc', 
    },
    select: {
      id: true,
      matiere: true,
      dateAbsence: true,
      typeJustification: true,
      status: true, 
      createdAt: true,
      raison: true,
      
    },
  });
}


async getMatieresBySituation(studentId: string) {
  const student = await this.prisma.etudiant.findUnique({
    where: { auth_id: studentId },
    select: { situation: true, specialite: true }
  });

  if (!student) throw new NotFoundException('Étudiant non trouvé');

  return await this.prisma.matiere.findMany({
    where: {
      situation: student.situation,
      OR: [
        { specialite: { has: student.specialite } }, 
        { specialite: { isEmpty: true } } 
      ]
    },
    orderBy: { nom_matiere: "asc" }
  });
}


// ════════════════════════════════════════════
// SCOLARITÉ — DASHBOARD JUSTIFICATIFS
// ════════════════════════════════════════════

// ─── 3. GRAPHIQUE CERCLE ──────────────────────────────────────────────────
async getGraphiqueJustification(authId: string, typeSeance?: string) {
  const niveauxVisibles = await this.getNiveauxVisibles(authId);

  const authIdsVisibles = await this.prisma.etudiant
    .findMany({
      where: { situation: { in: niveauxVisibles } },
      select: { auth_id: true },
    })
    .then((e) => e.map((x) => x.auth_id).filter((id): id is string => !!id));

  const whereBase: any = {
    studentAuthId: { in: authIdsVisibles },
    ...(typeSeance ? { typeJustification: typeSeance } : {}),
  };

  const [totalJustifies, totalEnAttente, totalRejetes] = await Promise.all([
    this.prisma.justificatif.count({ where: { ...whereBase, status: 'VALIDE' } }),
    this.prisma.justificatif.count({ where: { ...whereBase, status: 'EN_ATTENTE' } }),
    this.prisma.justificatif.count({ where: { ...whereBase, status: 'REJETE' } }),
  ]);

  const total = totalJustifies + totalEnAttente + totalRejetes;
  const pct = (val: number) =>
    total > 0 ? Math.round((val / total) * 100) : 0;

  return {
    type_seance_filtre:      typeSeance ?? 'Tous',
    types_disponibles:       ['EXAMEN', 'SEANCE_NORMALE'],
    total_justificatifs:     total,
    graphique_justification: {
      justifie:    pct(totalJustifies),
      non_justifie: 100 - pct(totalJustifies),
    },
  };
}

// ════════════════════════════════════════════
// SCOLARITÉ — LISTE JUSTIFICATIFS
// ════════════════════════════════════════════
// ─── Helper privé ─────────────────────────────────────────────────────────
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

// ─── Planning ─────────────────────────────────────────────────────────────
async getAllJustificatifs(authId: string, search?: string, date?: string) {
  const niveauxVisibles = await this.getNiveauxVisibles(authId);

  const etudiants = await this.prisma.etudiant.findMany({
    where: { situation: { in: niveauxVisibles } },
    select: { auth_id: true, nom: true, prenom: true, situation: true, email: true },
  });

  const authIdsAutorises = etudiants
    .map((e) => e.auth_id)
    .filter((id): id is string => !!id);

  const justificatifs = await this.prisma.justificatif.findMany({
    where: {
      studentAuthId: { in: authIdsAutorises },
      ...(date && {
        dateAbsence: {
          gte: new Date(date),
          lt:  new Date(new Date(date).setDate(new Date(date).getDate() + 1)),
        },
      }),
    },
    orderBy: { createdAt: 'desc' },
  });

  const result: any[] = [];
  for (const j of justificatifs) {
    const etudiant = etudiants.find((e) => e.auth_id === j.studentAuthId);
    if (search && etudiant) {
      const fullName = `${etudiant.nom} ${etudiant.prenom}`.toLowerCase();
      if (!fullName.includes(search.toLowerCase())) continue;
    }
    result.push({
      id:              j.id,
      nom_etudiant:    etudiant ? `${etudiant.nom} ${etudiant.prenom}` : 'Inconnu',
      email:           etudiant?.email ?? null,
      niveau:          etudiant?.situation ?? null,
      module:          j.matiere,    // ✅ corrigé
      date_absence:    j.dateAbsence,
      date_soumission: j.createdAt,
      type:            j.typeJustification,
      status:          j.status,
      commentaire:     j.commentaire ?? null,
    });
  }
  return result;
}

async getJustificatifDetails(authId: string, id: number) {
  const niveauxVisibles = await this.getNiveauxVisibles(authId);

  const j = await this.prisma.justificatif.findUnique({ where: { id } });
  if (!j) throw new NotFoundException('Justificatif introuvable');

  const etudiant = await this.prisma.etudiant.findFirst({
    where: { auth_id: j.studentAuthId },
    select: { nom: true, prenom: true, email: true, situation: true },
  });

  if (etudiant?.situation && !niveauxVisibles.includes(etudiant.situation)) {
    throw new NotFoundException('Accès refusé pour ce justificatif');
  }

  return {
    id: j.id,
    etudiant: {
      nom_complet: etudiant ? `${etudiant.nom} ${etudiant.prenom}` : 'Inconnu',
      email:       etudiant?.email ?? null,
      niveau:      etudiant?.situation ?? null,
    },
    absence: {
      module:          j.matiere,    // ✅ corrigé
      type:            j.typeJustification,
      date_absence:    j.dateAbsence,
      date_soumission: j.createdAt,
    },
    description:  j.raison,
    document_url: j.fileUrl,
    status:       j.status,
    commentaire:  j.commentaire ?? null,
  };
}

async validerJustificatif(id: number, commentaire?: string) {
  const j = await this.prisma.justificatif.findUnique({ where: { id } });
  if (!j) throw new NotFoundException('Justificatif introuvable');
  return this.prisma.justificatif.update({
    where: { id },
    data: { status: 'VALIDE', ...(commentaire !== undefined && { commentaire }) },
  });
}

async refuserJustificatif(id: number, commentaire?: string) {
  const j = await this.prisma.justificatif.findUnique({ where: { id } });
  if (!j) throw new NotFoundException('Justificatif introuvable');
  return this.prisma.justificatif.update({
    where: { id },
    data: { status: 'REJETE', ...(commentaire !== undefined && { commentaire }) },
  });
}
}