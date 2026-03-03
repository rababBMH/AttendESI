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

///VERIFIER OTP
async verifyOtp(VerifyOtpDto: VerifyOtpDto) {
  return this.authService.verifyResetOtp(VerifyOtpDto.email, VerifyOtpDto.otp);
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
    throw new UnauthorizedException('Invalid or expired refresh token');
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

///RESET PASSWORD
async resetPassword(ResetPasswordDto:ResetPasswordDto) {
  // 1. Vérification de l'OTP pour la deuxième fois
  // On utilise la méthode existante pour valider que l'utilisateur possède toujours le code valide
  const {email,otp,newPassword}=ResetPasswordDto
  const isOtpValid = await this.authService.verifyResetOtp(email, otp);

  if (!isOtpValid) {
    throw new UnauthorizedException("Code OTP invalide ou expiré pour la réinitialisation");
  }

  // 2. Récupération de l'identifiant (UID) de l'utilisateur via son email
  const { data: userData, error: userError } = await this.supabase.client.auth.admin.listUsers();
  const user = userData.users.find(u => u.email === email);

  if (userError || !user) {
    throw new BadRequestException("Utilisateur non trouvé");
  }

  // 3. Mise à jour effective du mot de passe
  // Utilisation de l'API Admin pour forcer le changement sans nécessiter l'ancien mot de passe
  const { error } = await this.supabase.client.auth.admin.updateUserById(
    user.id, 
    { password: newPassword }
  );

  if (error) throw new BadRequestException(error.message);

  return { message: "Mot de passe réinitialisé avec succès" };
}
}