import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { AuthAdminService } from './auth-admin.service';
import { CreateAuthAdminDto, ResetPasswordDto } from './dto/create-auth-admin.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { RefreshTokenDto, SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';
import { UpdatePasswordDto } from '../auth-prof/dto/create-auth-prof.dto';
import { EnseignantService } from '../auth-prof/auth-prof.service';
import { SupabaseAdminGuard } from './auth/admin-supabase.guard';

@Controller('auth-admin')
export class AuthAdminController {
  constructor(private readonly authAdminService: AuthAdminService, private readonly enseignantService: EnseignantService) {}

  @Post('logIn')
  @ApiOperation({ summary: 'Connexion réussie et réception du jeton JWT' })
  @ApiBody({ type: CreateAuthAdminDto })
  @ApiResponse({ status: 200, description: 'Connexion réussie, retourne le JWT' })
  @ApiResponse({ status: 401, description: 'Identifiants invalides' })
  logIn(@Body() authCredentialsDto: CreateAuthAdminDto) {
    return this.authAdminService.loginAdmin(authCredentialsDto);
  }

  ////REFRESH TOKEN
  @Post('refresh')
  @ApiOperation({ summary: 'Rafraîchir le jeton d\'accès' })
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) { 
    return await this.authAdminService.refreshToken(refreshTokenDto.refresh_token);
  }
  
  @Post('logOut')
  @UseGuards(SupabaseAdminGuard)
  @ApiOperation({ summary: 'Déconnexion de l\'utilisateur actuel' })
  @ApiResponse({ status: 200, description: 'Déconnexion réussie' })
  @ApiResponse({ status: 401, description: 'Non autorisé - jeton invalide' })
  logOut() {
    return this.authAdminService.logOut();
  }

  @Post('sync')
  sync() {
    return this.authAdminService.sync();
  }

  @Post('send-otp')
  sendOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.authAdminService.sendOtp(sendOtpDto);
  }

  @Post('verify-otp')
  verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authAdminService.verifyResetOtp(verifyOtpDto);
  }

  @Post('reset-password')
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authAdminService.resetPassword(resetPasswordDto);
  }
/////update password in settings////////
@Post('update-password')
@ApiBearerAuth()
@UseGuards(SupabaseAdminGuard) 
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
