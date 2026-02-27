import { ForbiddenException, Injectable, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { CreateAuthAdminDto } from './dto/create-auth-admin.dto';
import { UpdateAuthAdminDto } from './dto/update-auth-admin.dto';
import { EnseignantService } from '../auth-prof/auth-prof.service';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { ResetPasswordDto } from './dto/create-auth-admin.dto';
@Injectable()
export class AuthAdminService  implements OnModuleInit {
  supabaseService: any;
  
  constructor(private readonly enseignantService: EnseignantService,private prisma: PrismaService,
    private supabase: SupabaseService, ) {}
     async onModuleInit() {
    console.log('🔄 Application started: Syncing admins...');
    try {

      await this.sync();
    } catch (e) {
      console.error('❌ Auto-sync failed:', e);
    }
  }
  async loginAdmin(loginDto: CreateAuthAdminDto) {
  const admin = await this.prisma.admin.findUnique({
    where: { email: loginDto.email }
  });

  if (!admin) throw new ForbiddenException('Access denied: Unauthorized Admin');

  const { data, error } = await this.supabaseService.client.auth.signInWithPassword({
    email: loginDto.email,
    password: loginDto.password,
  });

  if (error) throw new UnauthorizedException('Invalid credentials');

  return {
    role: 'admin',
    user: { ...data.user, info: admin },
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token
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
    role: 'admin', 
    user: data.user,
  };
}
  async logOut() {
    return this.enseignantService.logoutProf();
  }

  ////SEND OTP CODE
  async sendOtp(email: string) {
    return this.enseignantService.sendOtp(email);
  }

  ///VERIFIER OTP
  async verifyOtp(email: string, otp: string) {
    return this.enseignantService.verifyOtp(email, otp);
  }

  ////RESET PASSWORD
  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    return this.enseignantService.resetPassword(resetPasswordDto);
  }

  async sync() {
    const Admins = await this.prisma.admin.findMany();

    console.log(`📊 Found ${Admins.length} admins in local database.`);

    if (Admins.length === 0) {
      console.warn('⚠️ No admins found to sync. Please check your "Admin" table content.');
      return [];
    }

    const results = [];

    for (const Admin of Admins) {

      const email = Admin.email;
      

      console.log(`🔄 Syncing: ${Admin.nom} ${Admin.prenom}...`);
      const { data, error } = await this.supabase.client.auth.admin.createUser({
        email: email,
        email_confirm: true,
        user_metadata: {
          nom: Admin.nom,
          prenom: Admin.prenom,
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
