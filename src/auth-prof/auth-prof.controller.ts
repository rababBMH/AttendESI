import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { EnseignantService } from './auth-prof.service';
import { CreateAuthProfDto, ResetPasswordDto } from './dto/create-auth-prof.dto';
import { UpdateAuthProfDto } from './dto/update-auth-prof.dto';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { RefreshTokenDto, SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';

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
      @UseGuards(SupabaseAuthGuard) 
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

  // المرحلة الثانية: تغيير كلمة المرور بعد التحقق الناجح
  @Post('reset-password')
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return await this.authProfService.resetPassword(resetPasswordDto);
  }
}
