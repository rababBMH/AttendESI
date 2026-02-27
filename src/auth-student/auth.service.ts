import { Injectable, UnauthorizedException, BadRequestException,OnModuleInit } from '@nestjs/common';
import { SupabaseService } from './auth/supabase/supabase.service';
import { AuthCredentialsDto, ResetPasswordDto } from './dto/create-auth.dto';
import { PrismaService } from '../prisma.service'

@Injectable()

export class AuthService implements OnModuleInit{
  constructor(private readonly supabaseService: SupabaseService, private readonly prisma: PrismaService) {}
  
 async onModuleInit() {
    console.log('🔄 Application started: Syncing students...');
    try {
      
      await this.syncStudentsToAuth();
    } catch (e) {
      console.error('❌ Auto-sync failed:', e);
    }
  }
// Login student
  async loginStudent(authCredentialsDto: AuthCredentialsDto) {
    const student = await this.prisma.etudiant.findUnique({
      where: { n_inscription_rand: authCredentialsDto.n_inscription }
    });

  if (!student) {
    throw new UnauthorizedException('n_inscription est introuvable');
  }

  
  const { data, error } = await this.supabaseService.client.auth.signInWithPassword({
    email: student.email, 
    password: authCredentialsDto.password,
  });

    if (error) {
      throw new UnauthorizedException('L\'email ou le mot de passe est incorrect');
    }

    return {
      message: "connexion réussie",
      role: 'student',
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_in: data.session.expires_in,
      user: data.user,
    };
  }
  ////refresh token
  async refreshToken(refreshToken: string) {
  const { data, error } = await this.supabaseService.client.auth.refreshSession({
    refresh_token: refreshToken,
  });

  if (error || !data.session) {
    throw new UnauthorizedException('Invalid or expired refresh token');
  }

  return {
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_in: data.session.expires_in,
    role: 'student', 
    user: data.user,
  };
}

// SEND OTP CODE 
async sendOtp(email: string) {
  const { data, error } = await this.supabaseService.client.auth.resetPasswordForEmail(email);

  if (error) throw new BadRequestException(error.message);
  return { message: 'Reset code sent to your email' };
}
////VERIFIER OTP
async verifyResetOtp(email: string, token: string) {
  const { data, error } = await this.supabaseService.client.auth.verifyOtp({
    email,
    token,
    type: 'recovery', 
  });

  if (error) throw new UnauthorizedException('Code invalid or expired');
  return data; 
}

///LOGOUT student
async logoutStudent() {
  const { error } = await this.supabaseService.client.auth.signOut();

  if (error) throw new UnauthorizedException('Erreur lors de la déconnexion');

  return { message: 'Déconnexion réussie' };
}

///student to auth
async syncStudentsToAuth() {
    
    const students = await this.prisma.etudiant.findMany();
    
    
    console.log(`📊 Found ${students.length} students in local database.`);

    if (students.length === 0) {
      console.warn('⚠️ No students found to sync. Please check your "etudiant" table content.');
      return [];
    }

    const results = [];

    for (const student of students) {
      
      const email = `${student.n_inscription_rand}@esi-sba.dz`;

      console.log(`🔄 Syncing: ${student.nom} ${student.prenom}...`);
      const { data, error } = await this.supabaseService.client.auth.admin.createUser({
        email: email,
        email_confirm: true,
        user_metadata: {
          nom: student.nom,
          prenom: student.prenom,
          n_inscription: student.n_inscription_rand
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
////RESET PASSWORD
async resetPassword(resetDto: ResetPasswordDto) {

  const { data, error: verifyError } = await this.supabaseService.client.auth.verifyOtp({
    email: resetDto.email,
    token: resetDto.otp,
    type: 'recovery', 
  });

  if (verifyError) {
    console.log('Supabase Error Detailed:', verifyError);
    throw new UnauthorizedException('Le code est invalide ou a expiré');
  }


  const { error: updateError } = await this.supabaseService.client.auth.updateUser({
    password: resetDto.newPassword,
  });

  if (updateError) {
    throw new BadRequestException(`Erreur lors de la mise à jour du mot de passe: ${updateError.message}`);
  }

  return { message: 'Réinitialisation du mot de passe réussie' };
}


}




