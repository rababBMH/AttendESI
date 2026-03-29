import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { GetProfileService } from './get-profile.service';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { SupabaseProfGuard } from '../auth-prof/auth/prof-supabase.guard';

@Controller('get-profile')
export class GetProfileController {
  constructor(private readonly getProfileService: GetProfileService) {}

  @Get('profile')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard)
  @ApiResponse({ status: 200, description: 'Profil récupéré avec succès' })
  @ApiResponse({ status: 401, description: 'Non autorisé - jeton invalide' })
  @ApiOperation({ summary: 'Obtenir mon profil personnel via le jeton' })
  async getMyProfile(@Req() req) {
    const authId = req.user.id;
    return this.getProfileService.getStudentProfile(authId);
  }

  @Get('profileProf')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiResponse({ status: 200, description: 'Profil récupéré avec succès' })
  @ApiResponse({ status: 401, description: 'Non autorisé - jeton invalide' })
  @ApiOperation({ summary: 'Obtenir le profil du professeur via le jeton' })
  async getProfProfile(@Req() req) {
    const authId = req.user.id;
    return this.getProfileService.getProfProfile(authId);
  }

  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @Get('dashboard/prof-stats')
  @ApiOperation({ summary: 'Récupérer les statistiques d\'absence par matière et groupe pour le professeur' })
  async handleGetProfStats(@Req() req) {
    const profAuthId = req.user.id;
    return await this.getProfileService.getStatsDashboardProf(profAuthId);
  }
}
