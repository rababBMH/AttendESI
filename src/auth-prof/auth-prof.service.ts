import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateAuthProfDto } from './dto/create-auth-prof.dto';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { AuthService } from '../auth-student/auth.service';
import { ResetPasswordDto} from './dto/create-auth-prof.dto';
import { SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';

@Injectable()
export class EnseignantService {
  
  constructor(
    private prisma: PrismaService,
    private supabase: SupabaseService,
    private authService: AuthService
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
    role: 'professor',
    user: data.user,
  };
}
  
// SEND OTP CODE 
 async sendOtp(SendOtpDto: SendOtpDto) {
  return this.authService.sendOtp(SendOtpDto.email);
}



///LOGOUT professeur
async logoutProf() {
  const { error } = await this.supabase.client.auth.signOut();

  if (error) throw new UnauthorizedException('Erreur lors de la déconnexion');

  return { message: 'Déconnexion réussie' };
}

////refresh token
  async refreshToken(refreshToken: string) {
  const { data, error } = await this.supabase.client.auth.refreshSession({
    refresh_token: refreshToken,
  });

  if (error || !data.session) {
    throw new UnauthorizedException('Le jeton de rafraîchissement est invalide ou expiré');
  }

  return {
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_in: data.session.expires_in,
    role: 'professor', 
    user: data.user,
  };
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
      console.log(`🔄 Syncing: ${professor.nom} ${professor.prenom}...`);
      const { data, error } = await this.supabase.client.auth.admin.createUser({
        email: email,
        email_confirm: true,
        user_metadata: {
          nom: professor.nom,
          prenom: professor.prenom,
        }
      });

      if (error) {
        console.error(` Failed for ${email}:`, error.message);
        results.push({ email, status: 'Error', message: error.message });
      } else {
        results.push({ email, status: 'Success', userId: data.user.id });
      }
    }

    console.log('✅ Sync process finished.');
    return results;
}

async verifyResetOtp(verifyOtpDto: VerifyOtpDto) {
  const { email, otp } = verifyOtpDto;
  const { data, error } = await this.supabase.client.auth.verifyOtp({
    email,
    token: otp,
    type: 'recovery', 
  });

  if (error) {
    throw new UnauthorizedException('Code invalide ou expiré');
  }

  return { 
    message: 'OTP validé avec succès',
    access_token: data.session?.access_token 
  }; 
}

async resetPassword(resetDto: ResetPasswordDto) {


  const { error: updateError } = await this.supabase.client.auth.updateUser({
    password: resetDto.newPassword,
  });

  if (updateError) {
    throw new BadRequestException(`Erreur lors de la mise à jour: ${updateError.message}`);
  }

  return { message: 'Réinitialisation du mot de passe réussie' };
}
//////////update password in settings ////////
async updatePassword(email: string, currentPass: string, newPass: string) {

  const { error: authError } = await this.supabase.client.auth.signInWithPassword({
    email: email, 
    password: currentPass,
  });

  if (authError) throw new UnauthorizedException('Le mot de passe actuel est incorrect');

  const { error: updateError } = await this.supabase.client.auth.updateUser({
    password: newPass
  });

  if (updateError) throw new BadRequestException(updateError.message);

  return { message: 'Mot de passe mis à jour avec succès' };
}

}
