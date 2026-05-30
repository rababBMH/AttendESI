import { Injectable } from '@nestjs/common';
import { CreateContacterAdminDto } from './dto/create-contacter-admin.dto';
import { UpdateContacterAdminDto } from './dto/update-contacter-admin.dto';
import { PrismaService } from '../prisma.service'
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';

@Injectable()
export class ContacterAdminService {
  constructor(private prisma: PrismaService, private supabase: SupabaseService) {}

  // src/contact/contact.service.ts
async createRequest(dto: CreateContacterAdminDto, authId: string) {
 
  const student = await this.prisma.etudiant.findUnique({
    where: { auth_id: authId },
    select: { nom: true, prenom: true}
  });

  return await this.prisma.contact_admin.create({
    data: {
      sujet: dto.sujet,
      description: dto.description,
      senderName: student ? `${student.prenom} ${student.nom}` : 'Étudiant Inconnu',
      authId: authId,
      createdAt: new Date(),
      role : "Etudiant",
      user :"etudiant"
    },
  });
}
async createProfRequest(dto: CreateContacterAdminDto, authId: string) {
 
  const prof = await this.prisma.professeur.findUnique({
    where: { auth_id: authId },
    select: { nom: true, prenom: true}
  });

  return await this.prisma.contact_admin.create({
    data: {
      sujet: dto.sujet,
      description: dto.description,
      senderName: prof ? `${prof.prenom} ${prof.nom}` : 'Prof Inconnu',
      authId: authId,
      createdAt: new Date(),
      role : "Prof",
      user: "professeur"
    },
  });
}
}
