import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards, ParseIntPipe, Query, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { AbsenceService } from './absence.service';
import { CreateAbsenceDto, FiltreAbsenceDto, MarquerAbsencesBody } from './dto/create-absence.dto';
import { UpdateAbsenceDto } from './dto/update-absence.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { SupabaseProfGuard } from '../auth-prof/auth/prof-supabase.guard';
import { SupabaseScolariteGuard } from '../auth-service_de_scolarite/auth/service-supabase.guard';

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
  async getNiveaux(@Req() req) {
    const authId = req.user.id;
    return this.absenceService.getNiveaux(authId);
  }

  @Get('groupes/:niveau')
  @UseGuards(SupabaseProfGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Prof : groupes par niveau' })
  async getGroupes(@Param('niveau') niveau: string,@Query('specialite') specialite?: string,) {
    return this.absenceService.getGroupesByNiveau(niveau,specialite || null);
  }

  @Get('matieres/:groupe')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiOperation({ summary: 'Prof : matières par groupe' })
  async getMatieres( @Query('niveau') niveau: string,
  @Query('specialite') specialite: string,
  @Query('groupe') groupe: string,
  @Req() req) {
    return this.absenceService.getMatieresByNiveauGroupAndProf(niveau, specialite, groupe, req.user.id);
  }

  @Get('etudiants/:groupe')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiOperation({ summary: 'Prof : liste étudiants par groupe' })
  async getEtudiants(@Query('niveau') niveau: string,
  @Query('specialite') specialite: string, // يمكن أن تكون فارغة
  @Query('groupe') groupe: string,) {
    const groupeNumber = parseInt(groupe, 10);
    return this.absenceService.getEtudiantsAppel(niveau,
    specialite,
    groupeNumber);
  }

  @Get('liste/:groupe/:matiereId')
  @UseGuards(SupabaseProfGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Prof : liste absences avec compteurs' })
  async getListe(
    @Query('niveau') niveau: string,
    @Query('specialite') specialite: string, // يمكن أن تكون فارغة
    @Query('groupe') groupe: string,
    @Query('matiereId') matiereId: string,
  ) {
    if (!niveau || !groupe || !matiereId) {
      throw new BadRequestException('Le niveau, le groupe et la matière sont obligatoires.');
    }
    const groupeNumber = parseInt(groupe, 10);
    const matiereIdNumber = parseInt(matiereId, 10);

    return this.absenceService.getEtudiantsAvecStatistiques(niveau,
      specialite,
      groupeNumber,
      matiereIdNumber);
  }

  @Post('marquer')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiOperation({ summary: 'Prof : marquer les absences' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        matiereId: { type: 'number', example: 1 },
        date: { type: 'string', example: '2026-03-14' },
        absentsAuthIds: { type: 'array', items: { type: 'string' }, example: ['auth_1', 'auth_2'] }
      }
    }
  })
  async marquer(@Body() body: any) {
  // التحقق اليدوي من وجود البيانات (بديل للـ DTO)
  const { matiereId, date, absentsAuthIds } = body;

  if (!matiereId || !date || !Array.isArray(absentsAuthIds)) {
    throw new BadRequestException("Données manquantes ou format invalide (matiereId, date, absentsAuthIds)");
  }

  try {
    // تنفيذ العملية من خلال الـ Service الذي يحتوي على Transaction
    const result = await this.absenceService.marquerAbsences(
      Number(matiereId), // التأكد من أنه رقم
      date,
      absentsAuthIds
    );

    return {
      message: "Opération réussie",
      count: result.count
    };
  } catch (error) {
    throw new InternalServerErrorException("Erreur de transaction : " + error.message);
  }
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

// ─── CONTROLLER ───────────────────────────────────────────────────────────

@Get('scolarite/dashboard')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : dashboard principal' })
async getAbsencesDashboard(@Req() req) {
  return this.absenceService.getAbsencesDashboard(req.user.id);
}

@Get('scolarite/dashboard/graphique-absences')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : graphique absences par module' })
@ApiQuery({ name: 'niveau', required: false, description: '1CS | 2CS | 3CS | 1CPI | 2CPI' })
async getGraphiqueAbsences(
  @Req() req,
  @Query('niveau') niveau?: string,
) {
  return this.absenceService.getGraphiqueAbsences(req.user.id, niveau);
}
}
