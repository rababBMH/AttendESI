import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { EnseignantService } from './auth-prof.service';
import { CreateAuthProfDto, ResetPasswordDto ,UpdatePasswordDto} from './dto/create-auth-prof.dto';
import { UpdateAuthProfDto } from './dto/update-auth-prof.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { RefreshTokenDto, SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';
import { SupabaseProfGuard } from './auth/prof-supabase.guard';


@Controller('auth-prof')
export class AuthProfController {
  constructor(private readonly authProfService: EnseignantService) {}

  ////LOGIN PROFESSEUR
    @Post('logIn')
    @ApiOperation({ summary: 'Connexion réussie et réception du jeton JWT' })
    @ApiBody({ type: CreateAuthProfDto })
    @ApiResponse({ status: 200, description: 'Connexion réussie, retourne le JWT' })
    @ApiResponse({ status: 401, description: 'Identifiants invalides' })
    findAll(@Body() AuthCredentialsDto: CreateAuthProfDto) {
      return this.authProfService.loginProf(AuthCredentialsDto);
    }

    ////REFRESH TOKEN
    @Post('refresh')
    @ApiOperation({ summary: 'Rafraîchir le jeton d\'accès' })
    async refresh(@Body() refreshTokenDto: RefreshTokenDto) { 
      return await this.authProfService.refreshToken(refreshTokenDto.refresh_token);
    }
    
    ////LOGOUT PROFESSEUR
      @UseGuards(SupabaseProfGuard) 
      @ApiBearerAuth()
      @Post('logOut')
      @ApiOperation({ summary: 'Déconnexion de l\'utilisateur actuel' })
      @ApiResponse({ status: 200, description: 'Déconnexion réussie' })
      @ApiResponse({ status: 401, description: 'Non autorisé - jeton invalide' })
      async logOut() {
        return this.authProfService.logoutProf();
      }

      ////SYNC PROFESSORS
  @Post('sync-professors')
  @ApiOperation({ summary: 'Sync all professors from DB to Supabase Auth' })
  async sync() {
    return await this.authProfService.syncProfToAuth();
  }

  @Post('send-otp')
  sendOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.authProfService.sendOtp(sendOtpDto);
  }

  @Post('verify-reset-otp')
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return await this.authProfService.verifyResetOtp(verifyOtpDto);
  }
/////update password in settings////////
@Post('update-password')
@ApiBearerAuth()
@UseGuards(SupabaseProfGuard) 
@ApiOperation({ summary: 'Mettre à jour le mot de passe de l\'utilisateur' })
@ApiResponse({ status: 201, description: 'Mot de passe mis à jour avec succès' })
@ApiResponse({ status: 401, description: 'Non autorisé - jeton invalide' })
async updatePassword(@Req() req, @Body() body: UpdatePasswordDto) {
  const userEmail = req.user.email;
  console.log(userEmail);
  return this.authProfService.updatePassword(
    userEmail, 
    body.currentPassword, 
    body.newPassword
  );
}
  @Post('reset-password')
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return await this.authProfService.resetPassword(resetPasswordDto);
  }
}
