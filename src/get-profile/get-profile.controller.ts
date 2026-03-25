import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Req } from '@nestjs/common';
import { GetProfileService } from './get-profile.service';
import { CreateGetProfileDto } from './dto/create-get-profile.dto';
import { UpdateGetProfileDto } from './dto/update-get-profile.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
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

}
