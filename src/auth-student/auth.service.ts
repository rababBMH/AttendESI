import { Injectable, UnauthorizedException, BadRequestException,OnModuleInit } from '@nestjs/common';
import { SupabaseService } from './auth/supabase/supabase.service';
import { AuthCredentialsDto, ResetPasswordDto, VerifyOtpDto } from './dto/create-auth.dto';
import { PrismaService } from '../prisma.service'

@Injectable()

export class AuthService {
  constructor(private readonly supabaseService: SupabaseService, private readonly prisma: PrismaService) {}
  

// Login student
async loginStudent(authCredentialsDto: AuthCredentialsDto) {
  const student = await this.prisma.etudiant.findUnique({
    where: { email: authCredentialsDto.email }
  });

  if (!student) {
    throw new UnauthorizedException('email est introuvable');
  }

  const { data, error } = await this.supabaseService.client.auth.signInWithPassword({
    email: authCredentialsDto.email, 
    password: authCredentialsDto.password,
  });

  if (error) {
    throw new UnauthorizedException('L\'email ou le mot de passe est incorrect');
  }

  // 🌟 هنا نقوم بإرجاع البيانات كاملة ومدمجة لهدى
  return {
    message: "connexion réussie",
    role: 'student',
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_in: data.session.expires_in,
    user: {
      ...data.user,                          // بيانات السوبابيز الأساسية (id, email...)
      niveau: student.situation,            // ⏱️ إرسال المستوى (مثل: 1CPI, 2CS)
      specialite: student.specialite || null,
      group:student.groupe // ⏱️ إرسال التخصص (مثل: ISI) إن وجد
    },
  };
}
  ////refresh token
  async refreshToken(refreshToken: string) {
  const { data, error } = await this.supabaseService.client.auth.refreshSession({
    refresh_token: refreshToken,
  });

  if (error || !data.session) {
    throw new UnauthorizedException('Le jeton de rafraîchissement est invalide ou expiré');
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
  return { message: 'Un code de réinitialisation a été envoyé à votre adresse e-mail' };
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
      
      const email = student.email;

      console.log(`🔄 Syncing: ${student.nom} ${student.prenom}...`);
      const { data, error } = await this.supabaseService.client.auth.admin.createUser({
        email: email,
        email_confirm: true,
        user_metadata: {
          nom: student.nom,
          prenom: student.prenom,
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
 async verifyResetOtp(verifyOtpDto: VerifyOtpDto) {
    const { email, otp } = verifyOtpDto;
    const { data, error } = await this.supabaseService.client.auth.verifyOtp({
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
  
  
    const { error: updateError } = await this.supabaseService.client.auth.updateUser({
      password: resetDto.newPassword,
    });
  
    if (updateError) {
      throw new BadRequestException(`Erreur lors de la mise à jour: ${updateError.message}`);
    }
  
    return { message: 'Réinitialisation du mot de passe réussie' };
  }

  async updateFcmToken(studentAuthId: string, fcmToken: string) {
  return await this.prisma.etudiant.update({
    where: { auth_id: studentAuthId },
    data: { fcmToken: fcmToken },
  });
}
}




