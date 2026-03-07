import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateAuthServiceDeScolariteDto } from './dto/create-auth-service_de_scolarite.dto';
import {EnseignantService} from '../auth-prof/auth-prof.service';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { AuthService } from '../auth-student/auth.service';
import { ResetPasswordDto } from './dto/create-auth-service_de_scolarite.dto';
import { SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';
@Injectable()
export class AuthServiceDeScolariteService {
 
  constructor(private readonly enseignantService: EnseignantService, private prisma: PrismaService, private supabase: SupabaseService, private authService: AuthService) {}
  ////LogIn SERVICE DE SCOLARITE
  async loginScolarite(loginDto: CreateAuthServiceDeScolariteDto) {
  const staff = await this.prisma.serviceScolarite.findUnique({
    where: { email: loginDto.email }
  });

  if (!staff) throw new UnauthorizedException('Accès refusé : Vous n\'avez pas les droits d\'administration nécessaires');

  const { data, error } = await this.supabase.client.auth.signInWithPassword({
    email: loginDto.email,
    password: loginDto.password,
  });

  if (error) throw new UnauthorizedException('Identifiants invalides');

  return {
    role: 'scolarite',
    user: { ...data.user, info: staff },
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token
  };
}

////refresh token
  async refreshToken(refreshToken: string) {
  const { data, error } = await this.supabase.client.auth.refreshSession({
    refresh_token: refreshToken,
  });

  if (error || !data.session) {
    throw new UnauthorizedException('Jeton de rafraîchissement invalide ou expiré');
  }

  return {
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_in: data.session.expires_in,
    role: 'scolarite', 
    user: data.user,
  };
}

///SEND OTP
    async sendOTP(sendOtpDto: SendOtpDto) {
      return this.authService.sendOtp(sendOtpDto.email);
    }


  ////LogOut SERVICE DE SCOLARITE
  async logOut() {
    return this.enseignantService.logoutProf();
  }

  ////Sync SERVICE DE SCOLARITE
  async sync() {
    const ServicesScolarite = await this.prisma.serviceScolarite.findMany();

    console.log(`📊 Found ${ServicesScolarite.length} services de scolarité in local database.`);

    if (ServicesScolarite.length === 0) {
      console.warn(' No services de scolarité found to sync. Please check your "ServiceScolarite" table content.');
      return [];
    }

    const results = [];

    for (const Service of ServicesScolarite) {

      const email = Service.email;

      console.log(`🔄 Syncing: ${Service.nom} ${Service.prenom}...`);
      const { data, error } = await this.supabase.client.auth.admin.createUser({
        email: email,
        email_confirm: true,
        user_metadata: {
          nom: Service.nom,
          prenom: Service.prenom,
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
}
