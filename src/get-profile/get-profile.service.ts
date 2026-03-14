import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateGetProfileDto } from './dto/create-get-profile.dto';
import { UpdateGetProfileDto } from './dto/update-get-profile.dto';
import { PrismaService } from '../prisma.service'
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
    throw new NotFoundException('Étudiant non trouvé dans la base de données');
  }

  return prof;
}
}

