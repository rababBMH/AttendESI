import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { SupabaseService } from './auth/supabase/supabase.service';
import { AuthCredentialsDto } from './dto/create-auth.dto';
import {forgotPasswordDto} from './dto/create-auth.dto';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class AuthService {
  prisma: PrismaClient;
  constructor(private readonly supabaseService: SupabaseService) {
    this.prisma = new PrismaClient();
  }

// Login student
  async loginStudent(authCredentialsDto: AuthCredentialsDto) {
    const fackemail=`${authCredentialsDto.n_inscription}@esi-sba.dz`
    const { data, error } = await this.supabaseService.client.auth.signInWithPassword({
      email: fackemail,
      password: authCredentialsDto.password,
    });

    if (error) {
      throw new UnauthorizedException('L\'email ou le mot de passe est incorrect');
    }

    return {
      message: "connexion réussie",
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_in: data.session.expires_in,
      user: data.user,
    };
  }
  ////refresh token
  async refresh(refreshToken: string) {
  const { data, error } = await this.supabaseService.client.auth.refreshSession({
    refresh_token: refreshToken,
  });

  if (error) throw new UnauthorizedException('session terminee, veuillez vous reconnecter');

  return data.session;
}

// SEND OTP CODE 
async sendOTP(forgotPasswordDto: forgotPasswordDto) {
  const { email } = forgotPasswordDto;
  const { error } = await this.supabaseService.client.auth.signInWithOtp({
    email: email,
    options: {
      shouldCreateUser: false, 
    },
  });

  if (error) {
    throw new BadRequestException('Erreur lors de l\'envoi du code: ' + error.message);
  }

  return { message: 'Le code OTP a été envoyé à votre email' };
}

////VERIFIER OTP
async verifyOtpAndResetPassword(email: string, token: string, newPassword: string) {
  const { data, error: verifyError } = await this.supabaseService.client.auth.verifyOtp({
    email,
    token,
    type: 'recovery', 
  });

  if (verifyError || !data.user) {
    throw new UnauthorizedException('Code OTP invalide ou expiré');
  }

  const { error: updateError } = await this.supabaseService.client.auth.updateUser({
    password: newPassword
  });

  if (updateError) {
    throw new BadRequestException('Erreur lors de la mise à jour: ' + updateError.message);
  }

  return { message: 'Mot de passe réinitialisé avec succès' };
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
  const results = [];

  for (const student of students) {
    const email = `${student.n_inscription_rand}@esi-sba.dz`;
    const password = student.n_inscription_rand ;

    const { data, error } = await this.supabaseService.client.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true, 
      user_metadata: { 
        nom: student.nom, 
        prenom: student.prenom,
        n_inscription: student.n_inscription_rand 
      }
    });

    if (error) {
      results.push({ student: email, status: 'Error', message: error.message });
    } else {
      results.push({ student: email, status: 'Success' });
    }
  }

  return results;
}
}

