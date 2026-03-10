import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards } from '@nestjs/common';
import { AbsenceService } from './absence.service';
import { CreateAbsenceDto } from './dto/create-absence.dto';
import { UpdateAbsenceDto } from './dto/update-absence.dto';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';

@Controller('absence')
export class AbsenceController {
  constructor(private readonly absenceService: AbsenceService) {}
  
  @Get('accueil')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard) 
  @ApiOperation({ summary: 'Récupérer l\'accueil de l\'étudiant' })
  @ApiResponse({ status: 200, description: 'Accueil récupéré avec succès.' })
  @ApiResponse({ status: 404, description: 'Étudiant non trouvé.' })
  async getAccueil(@Req() req) {
    return this.absenceService.getAccueil(req.user.id);
  }
}
