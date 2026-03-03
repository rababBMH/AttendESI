import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthCredentialsDto, RefreshTokenDto, ResetPasswordDto, SendOtpDto, VerifyOtpDto } from './dto/create-auth.dto';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from './auth/supabase/supabase.guard';
import { verify } from 'crypto';

@Controller('authStudent')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
////LOGIN STUDENT
  @Post('logIn')
  @ApiOperation({ summary: 'Connexion réussie et réception du jeton JWT' })
  @ApiBody({ type: AuthCredentialsDto })
  @ApiResponse({ status: 200, description: 'Connexion réussie, retourne le JWT' })
  @ApiResponse({ status: 401, description: 'Identifiants invalides' })
  findAll(@Body() AuthCredentialsDto: AuthCredentialsDto) {
    return this.authService.loginStudent(AuthCredentialsDto);
  }

////REFRESH TOKEN
@Post('refresh')
@ApiOperation({ summary: 'Rafraîchir le jeton d\'accès' })
async refresh(@Body() refreshTokenDto: RefreshTokenDto) { 
  return await this.authService.refreshToken(refreshTokenDto.refresh_token);
}
///LOGOUT STUDENT
  @UseGuards(SupabaseAuthGuard) 
  @Post('logOut')
  @ApiOperation({ summary: 'Déconnexion de l\'utilisateur actuel' })
  @ApiResponse({ status: 200, description: 'Déconnexion réussie' })
  @ApiResponse({ status: 401, description: 'Non autorisé - jeton invalide' })
  async logOut() {
    return this.authService.logoutStudent();
  }
////SYNC STUDENTS
  @Post('sync-students')
  @ApiOperation({ summary: 'Synchroniser tous les étudiants de la base de données vers Supabase Auth' })
  async sync() {
    return await this.authService.syncStudentsToAuth();
  }
  /////SEND OTP
@Post('send-otp')
async sendOtp(@Body() sendOtpDto: SendOtpDto) {
  return this.authService.sendOtp(sendOtpDto.email);
}
///VERIFY OTP
@Post('verify-otp')
async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
  return this.authService.verifyResetOtp(verifyOtpDto);
}

//////RESET PASSWORD 

@Post('reset-password')
@ApiOperation({ summary: 'Réinitialiser le mot de passe' })
async resetPassword(@Body() resetDto: ResetPasswordDto) {
  return await this.authService.resetPassword(resetDto);
}
}


