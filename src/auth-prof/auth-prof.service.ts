import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateAuthProfDto } from './dto/create-auth-prof.dto';
import { UpdateAuthProfDto } from './dto/update-auth-prof.dto';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
@Injectable()
export class EnseignantService {
  supabaseService: any;
  constructor(
    private prisma: PrismaService,
    private supabase: SupabaseService, 
  ) {}

 // auth.service.ts

async loginProf(loginDto: CreateAuthProfDto) {

  const { data, error } = await this.supabase.client.auth.signInWithPassword({
    email: loginDto.email,
    password: loginDto.password,
  });

  if (error) {
    throw new UnauthorizedException('L\'email ou le mot de passe est incorrect');
  }

  return {
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    user: data.user,
  };
}
///LOGOUT professeur
async logoutProf() {
  const { error } = await this.supabaseService.client.auth.signOut();

  if (error) throw new UnauthorizedException('Erreur lors de la déconnexion');

  return { message: 'Déconnexion réussie' };
}

///student to auth
async syncProfToAuth() {

    const professors = await this.prisma.professeur.findMany();

    console.log(`📊 Found ${professors.length} professors in local database.`);

    if (professors.length === 0) {
      console.warn('⚠️ No professors found to sync. Please check your "professeur" table content.');
      return [];
    }

    const results = [];

    for (const professor of professors) {

      const email = professor.email;
      const password = professor.mot_de_passe;

      console.log(`🔄 Syncing: ${professor.nom} ${professor.prenom}...`);
      const { data, error } = await this.supabaseService.client.auth.admin.createUser({
        email: email,
        password: password,
        email_confirm: true,
        user_metadata: {
          nom: professor.nom,
          prenom: professor.prenom,
        }
      });

      if (error) {
        console.error(`❌ Failed for ${email}:`, error.message);
        results.push({ email, status: 'Error', message: error.message });
      } else {
        results.push({ email, status: 'Success', userId: data.user.id });
      }
    }

    console.log('✅ Sync process finished.');
    return results;
}
}
