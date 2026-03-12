import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards, ParseIntPipe } from '@nestjs/common';
import { AbsenceService } from './absence.service';
import { CreateAbsenceDto, FiltreAbsenceDto, MarquerAbsencesBody } from './dto/create-absence.dto';
import { UpdateAbsenceDto } from './dto/update-absence.dto';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { SupabaseProfGuard } from '../auth-prof/auth/prof-supabase.guard';

@Controller('absence')
export class AbsenceController {
  constructor(private readonly absenceService: AbsenceService) {}
  
  // ════════ ÉTUDIANT ════════
  @Get('accueil')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard) 
  @ApiOperation({ summary: 'Récupérer l\'accueil de l\'étudiant' })
  @ApiResponse({ status: 200, description: 'Accueil récupéré avec succès.' })
  @ApiResponse({ status: 404, description: 'Étudiant non trouvé.' })
  async getAccueil(@Req() req) {
    return this.absenceService.getAccueil(req.user.id);
  }

  // @Get('me')
  // @UseGuards(SupabaseAuthGuard)
  // @ApiOperation({ summary: 'Étudiant : mes absences' })
  // async findMine(@Req() req) {
  //   return this.absenceService.findMyAbsences(req.user.id);
  // }

  // ════════ PROFESSEUR ════════

  @Get('niveaux')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiOperation({ summary: 'Prof : liste des niveaux' })
  async getNiveaux() {
    return this.absenceService.getNiveaux();
  }

  @Get('groupes/:niveau')
  @UseGuards(SupabaseProfGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Prof : groupes par niveau' })
  async getGroupes(@Param('niveau') niveau: string) {
    return this.absenceService.getGroupesByNiveau(niveau);
  }

  @Get('matieres/:groupe')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiOperation({ summary: 'Prof : matières par groupe' })
  async getMatieres(@Param('groupe', ParseIntPipe) groupe: number) {
    return this.absenceService.getMatieresByGroupe(groupe);
  }

  @Get('etudiants/:groupe')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiOperation({ summary: 'Prof : liste étudiants par groupe' })
  async getEtudiants(@Param('groupe', ParseIntPipe) groupe: number) {
    return this.absenceService.getEtudiantsByGroupe(groupe);
  }

  @Get('liste/:groupe/:matiereId')
  @UseGuards(SupabaseProfGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Prof : liste absences avec compteurs' })
  async getListe(
    @Param('groupe', ParseIntPipe) groupe: number,
    @Param('matiereId', ParseIntPipe) matiereId: number,
  ) {
    return this.absenceService.getListeAbsencesParGroupe(groupe, matiereId);
  }

  @Post('marquer')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiOperation({ summary: 'Prof : marquer les absences' })
  async marquer(@Body() body: MarquerAbsencesBody) {
    console.log('body reçu:', body); // ✅ log pour vérifier
    return this.absenceService.marquerAbsences(body.filtre, body.absences);
   }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiOperation({ summary: 'Prof : modifier une absence' })
  async modifier(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<CreateAbsenceDto>,
  ) {
    return this.absenceService.modifierAbsence(id, dto);
  }

  
}
