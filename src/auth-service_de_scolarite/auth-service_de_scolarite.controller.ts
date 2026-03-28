import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { AuthServiceDeScolariteService } from './auth-service_de_scolarite.service';
import { CreateAuthServiceDeScolariteDto, ResetPasswordDto } from './dto/create-auth-service_de_scolarite.dto';
import { RefreshTokenDto, SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { UpdatePasswordDto } from '../auth-prof/dto/create-auth-prof.dto';
import { EnseignantService } from '../auth-prof/auth-prof.service';
import { SupabaseScolariteGuard } from './auth/scolarite-supabase.guard';
@Controller('auth-service-de-scolarite')
export class AuthServiceDeScolariteController {
  constructor(private readonly authServiceDeScolariteService: AuthServiceDeScolariteService, private readonly enseignantService: EnseignantService) {}

 ////LOGIN SERVICE DE SCOLARITE
    @Post('logIn')
    @ApiOperation({ summary: 'Connexion réussie et réception du jeton JWT' })
    @ApiBody({ type: CreateAuthServiceDeScolariteDto })
    @ApiResponse({ status: 200, description: 'Connexion réussie, retourne le JWT' })
    @ApiResponse({ status: 401, description: 'Identifiants invalides' })
    findAll(@Body() AuthCredentialsDto: CreateAuthServiceDeScolariteDto) {
      return this.authServiceDeScolariteService.loginScolarite(AuthCredentialsDto);
    }
////REFRESH TOKEN
@Post('refresh')
@ApiOperation({ summary: 'Refresh access token' })
async refresh(@Body() refreshTokenDto: RefreshTokenDto) { 
  return await this.authServiceDeScolariteService.refreshToken(refreshTokenDto.refresh_token);
} 
    ////LOGOUT PROFESSEUR
      @UseGuards(SupabaseScolariteGuard) 
      @Post('logOut')
      @ApiOperation({ summary: 'Déconnexion de l\'utilisateur actuel' })
      @ApiResponse({ status: 200, description: 'Déconnexion réussie' })
      @ApiResponse({ status: 401, description: 'Non autorisé - jeton invalide' })
      async logOut() {
        return this.authServiceDeScolariteService.logOut();
      }

      ////SYNC PROFESSORS
  @Post('sync-professors')
  @ApiOperation({ summary: 'Synchroniser tous les professeurs de la base de données vers Supabase Auth' })
  async sync() {
    return await this.authServiceDeScolariteService.sync();
  }

  @Post('send-otp')
  sendOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.authServiceDeScolariteService.sendOTP(sendOtpDto);
  }

  @Post('verify-otp')
  verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authServiceDeScolariteService.verifyResetOtp(verifyOtpDto);
  }

  @Post('reset-password')
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authServiceDeScolariteService.resetPassword(resetPasswordDto);
  }
  
  @Post('update-password')
  @ApiBearerAuth()
  @UseGuards(SupabaseScolariteGuard) 
  @ApiOperation({ summary: 'Mettre à jour le mot de passe de l\'utilisateur' })
  @ApiResponse({ status: 201, description: 'Mot de passe mis à jour avec succès' })
  @ApiResponse({ status: 401, description: 'Non autorisé - jeton invalide' })
  async updatePassword(@Req() req, @Body() body: UpdatePasswordDto) {
    const userEmail = req.user.email;
    console.log(userEmail);
    return this.enseignantService.updatePassword(
      userEmail, 
      body.currentPassword, 
      body.newPassword
    );
  }
}
