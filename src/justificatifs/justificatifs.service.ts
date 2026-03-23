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
        matiereIds: Array.isArray(dto.matiereIds) 
        ? dto.matiereIds.map(id => Number(id)) 
        : [Number(dto.matiereIds)],
        dateAbsenceDebut: new Date(dto.dateAbsenceDebut),
        dateAbsenceFin:new Date(dto.dateAbsenceFin),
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
      matiereIds: Array.isArray(dto.matiereIds) 
        ? dto.matiereIds.map(id => Number(id)) 
        : [Number(dto.matiereIds)],
      raison: dto.raison,
      typeJustification: dto.typeJustification, 
      dateAbsenceDebut: new Date(dto.dateAbsenceDebut),
      dateAbsenceFin:new Date(dto.dateAbsenceFin),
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
      dateAbsenceDebut: true,
      dateAbsenceFin: true,
      commentaire: true,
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
}