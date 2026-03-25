import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { GetProfileService } from './get-profile.service';
import { CreateGetProfileDto } from './dto/create-get-profile.dto';
import { UpdateGetProfileDto } from './dto/update-get-profile.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { SupabaseScolariteGuard } from '../auth-service_de_scolarite/auth/service-supabase.guard';

@Controller('get-profile')
export class GetProfileController {
  constructor(private readonly getProfileService: GetProfileService) {}

@Get('profile') 
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard) 
@ApiResponse({ status: 200, description: 'Profil récupéré avec succès' })
@ApiResponse({ status: 401, description: 'Non autorisé - jeton invalide' })
@ApiOperation({ summary: 'Obtenir mon profil personnel (via Token)' })
async getMyProfile(@Req() req) {
  const authId = req.user.id;
  return this.getProfileService.getStudentProfile(authId);
}
@Get('profileProf') 
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard) 
@ApiResponse({ status: 200, description: 'Profil récupéré avec succès' })
@ApiResponse({ status: 401, description: 'Non autorisé - jeton invalide' })
@ApiOperation({ summary: 'Obtenir mon profil personnel (via Token)' })
async getProfProfile(@Req() req) {
  const authId = req.user.id;
  return this.getProfileService.getProfProfile(authId);
}

  @Get('scolarite')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : profil' })
async getScolariteProfile(@Req() req) {
  return this.getProfileService.getScolariteProfile(req.user.id);
}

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
  @UseGuards(SupabaseAuthGuard)
  @ApiResponse({ status: 200, description: 'Profil récupéré avec succès' })
  @ApiResponse({ status: 401, description: 'Non autorisé - jeton invalide' })
  @ApiOperation({ summary: 'Obtenir le profil du professeur via le jeton' })
  async getProfProfile(@Req() req) {
    const authId = req.user.id;
    return this.getProfileService.getProfProfile(authId);
  }

  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard)
  @Get('dashboard/prof-stats')
  @ApiOperation({ summary: 'Récupérer les statistiques d\'absence par matière et groupe pour le professeur' })
  async handleGetProfStats(@Req() req) {
    const profAuthId = req.user.id;
    return await this.getProfileService.getStatsDashboardProf(profAuthId);
  }
}
