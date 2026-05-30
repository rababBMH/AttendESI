import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards, ParseIntPipe, Query, BadRequestException, InternalServerErrorException, Put, Res } from '@nestjs/common';
import { AbsenceService } from './absence.service';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { SupabaseProfGuard } from '../auth-prof/auth/prof-supabase.guard';
import { GenererQrDto, ModifierAppelDto, ScannerQrDto } from './dto/create-absence.dto';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import type { Response } from 'express';
@Controller('absence')
export class AbsenceController {
  constructor(private readonly absenceService: AbsenceService) {}
  
  // ════════ ÉTUDIANT ════════
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard)
  @Get('accueil')
  @ApiOperation({ summary: 'Récupérer l\'accueil de l\'étudiant' })
  @ApiResponse({ status: 200, description: 'Accueil récupéré avec succès.' })
  @ApiResponse({ status: 404, description: 'Étudiant non trouvé.' })
  async getAccueil(@Req() req) {
    console.log('User from request:', req.user);
    return this.absenceService.getAccueil(req.user.id);
  }

  

  // ════════ PROFESSEUR ════════

  @Get('niveaux')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiOperation({ summary: 'Prof : liste des niveaux' })  
  @ApiResponse({ status: 200, description: 'niveaux récupérés avec succès.' })
  @ApiResponse({ status: 404, description: 'Aucun niveau trouvé.' })
  async getNiveaux(@Req() req) {
    const authId = req.user.id;
    return this.absenceService.getNiveaux(authId);
  }

@Get('specialites')
@ApiBearerAuth()
@UseGuards(SupabaseProfGuard)
@ApiOperation({ summary: 'Récupérer les spécialités par niveau pour le prof connecté' })
async getSpecs(@Req() req: any) {
  return await this.absenceService.getOnlyExistingSpecialites();
}

@Get('groupes/:niveau')
  @UseGuards(SupabaseProfGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Prof : groupes par niveau' })
  @ApiResponse({ status: 200, description: 'Groupes récupérés avec succès.' })
  @ApiResponse({ status: 404, description: 'Aucun groupe trouvé pour le niveau fourni.' })
  // 👇 أضيفي هذا السطر لتحديد أن معامل الـ Query اختياري في Swagger
  @ApiQuery({ name: 'specialite', required: false, type: String, description: 'Spécialité optionnelle (ex: SIW, ISI, IASD, CS)' })
  async getGroupes(
    @Param('niveau') niveau: string,
    @Req() req: any,
    @Query('specialite') specialite?: string
  ) {
    return this.absenceService.getGroupesByNiveau(niveau, req.user.id, specialite || null);
  }
  @Get('matieres/:groupe')
  @UseGuards(SupabaseProfGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Prof : matières par groupe' })
  @ApiResponse({ status: 200, description: 'Matières récupérées avec succès.' })
  @ApiResponse({ status: 404, description: 'Aucune matière trouvée pour les critères fournis.' })
  @ApiQuery({ name: 'specialite', required: false, type: String, description: 'Spécialité optionnelle (ex: SIW, ISI, IASD, CS)' })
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
  @ApiResponse({ status: 200, description: 'Étudiants récupérés avec succès.' })
  @ApiResponse({ status: 404, description: 'Aucun étudiant trouvé pour le groupe fourni.' })
  @ApiQuery({ name: 'specialite', required: false, type: String, description: 'Spécialité optionnelle (ex: SIW, ISI, IASD, CS)' })
  async getEtudiants(@Query('niveau') niveau: string,
  @Query('specialite') specialite: string,
  @Query('groupe') groupe: string,
  @Query('matiereId') matiereId: number,
  @Req() req) {
    const groupeNumber = parseInt(groupe, 10);
    return this.absenceService.getEtudiantsAppel(niveau,
    specialite,
    groupeNumber,matiereId);
  }

  @Get('liste/:groupe/:matiereId')
  @UseGuards(SupabaseProfGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Prof : liste absences avec compteurs (nombre absence-presence-absence justifiee)' })
  @ApiResponse({ status: 200, description: 'Liste des absences récupérée avec succès.' })
  @ApiResponse({ status: 400, description: 'Paramètres invalides (niveau, groupe ou matière manquants).' })
  @ApiResponse({ status: 404, description: 'Aucune donnée trouvée pour les critères fournis.' })
  @ApiQuery({ name: 'specialite', required: false, type: String, description: 'Spécialité optionnelle (ex: SIW, ISI, IASD, CS)' })
  async getListe(
    @Query('niveau') niveau: string,
    @Query('specialite') specialite: string,
    @Query('groupe') groupe: number,
    @Query('matiereId') matiereId: string,
  ) {
    if (!niveau || !groupe || !matiereId) {
      throw new BadRequestException('Le niveau, le groupe et la matière sont obligatoires.');
    }
    const matiereIdNumber = parseInt(matiereId, 10);
    const groupeINT = Number(groupe)
    return this.absenceService.getEtudiantsAvecStatistiques(niveau,
      groupeINT,
      matiereIdNumber,
    specialite);
  }

  @Post('marquerAbsences')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiOperation({ summary: 'Prof : marquer les absences' })
  @ApiBody({
  schema: {
    type: 'object',
    properties: {
      matiereId: { 
        type: 'number', 
        description: 'L\'ID de la matière concernée', 
        example: 5 
      },
      date: { 
        type: 'string', 
        description: 'Date de la séance (format YYYY-MM-DD)', 
        example: '2026-03-14' 
      },
      niveau: { 
        type: 'string', 
        description: 'Ex: 1 ère année, 2 ème année...', 
        example: '2CS' 
      },
      specialite: { 
        type: 'string', 
        description: 'Ex: CP, IASD, ISI...', 
        example: 'ISI' 
      },
      groupe: { 
        type: 'number', 
        description: 'Ex: groupe 01, groupe 02...', 
        example: 2 
      },
      heureDebut: { 
        type: 'string', 
        description: 'Heure de début de la séance (format HH:MM)', 
        example: '08:30' 
      },
      absents: { 
        type: 'array', 
        items: { type: 'string' }, 
        description: 'Liste des UUIDs des étudiants absents',
        example: ['uuid-abc-123', 'uuid-def-456'] 
      },
      presents: { 
        type: 'array', 
        items: { type: 'string' }, 
        description: 'Liste des UUIDs des étudiants présents',
        example: ['uuid-ghi-789', 'uuid-jkl-012'] 
      }
    },
    required: ['matiereId', 'date', 'niveau', 'specialite', 'groupe', 'absents', 'presents']
  }
})
  @ApiResponse({ status: 201, description: 'Appel enregistré avec succès.' })
  @ApiResponse({ status: 400, description: 'Données invalides pour l\'enregistrement de l\'appel.' })
  async handleAppel(@Body() body: any, @Req() req) {
  const { matiereId, date, absents, presents, niveau, specialite, groupe,heureDebut } = body;
  const profAuthId = req.user.id;
  return await this.absenceService.enregistrerAppelGlobal(
    Number(matiereId),
    date,
    absents,
    presents,
    groupe,
    niveau,
    specialite,
    profAuthId,
    heureDebut
  );
}

@Get('edit-list')
  @ApiOperation({ summary: 'Récupérer la liste d\'appel pour modification' })
  @ApiResponse({ status: 200, description: 'Liste pour modification récupérée avec succès.' })
  @ApiResponse({ status: 404, description: 'Aucun enregistrement trouvé pour la date/matière fournie.' })
  @ApiQuery({ name: 'specialite', required: false, type: String, description: 'Spécialité optionnelle (ex: SIW, ISI, IASD, CS)' })
  async getListePourModification(
    @Query('matiereId') matiereId: string,
    @Query('date') date: string,
    @Query('niveau') niveau: string,
    @Query('specialite') specialite: string,
    @Query('groupe') groupe: string,
    @Query('heureDebut') heureDebut: string,
  ) {
    return await this.absenceService.getListePourModification(
      Number(matiereId),
      date,
      niveau,
      specialite,
      Number(groupe),
      heureDebut
    );
  }
// src/absence/absence.controller.ts

@Put('modifier')
  @ApiOperation({ summary: 'Modifier la feuille d\'absence d\'une séance existante' })
  @ApiBody({ type: ModifierAppelDto }) // affiche le schéma DTO dans Swagger
  @ApiResponse({ status: 200, description: 'Appel modifié avec succès.' })
  @ApiResponse({ status: 400, description: 'Données invalides pour la modification.' })
  async handleModifierAppel(@Body() body: ModifierAppelDto) {
    return await this.absenceService.ModifierAppel(body);
  }

  @Get('export-excel/:niveau/:specialite/:groupe/:matiereId')
  @ApiOperation({ summary: 'Télécharger les statistiques sous format Excel' })
  @ApiQuery({ name: 'specialite', required: false, type: String, description: 'Spécialité optionnelle (ex: SIW, ISI, IASD, CS)' })
  async downloadExcel(
  @Param('niveau') niveau: string,
  @Param('specialite') specialite: string,
  @Param('groupe') groupe: number,
  @Param('matiereId') matiereId: number,
  @Res() res: Response // استيراد Response من express
) {
  return await this.absenceService.exportStatsToExcel(niveau, specialite, groupe, matiereId, res);
}
@UseGuards(SupabaseProfGuard)
@ApiBearerAuth()
@Post('qr/generer')
  async genererSessionQR(
  @Body() dto: GenererQrDto,@Req() req // 🌟 استخدام الكلاس هنا بدلاً من الكائن المباشر
) {
  console.log('Données reçues:', dto);
  const profAuthId = req.user.id;
  return this.absenceService.genererSessionQRCode(
    dto.matiereId,
    dto.groupe,
    dto.niveau,
    dto.specialite,
    profAuthId,
    dto.heureDebut,
    
  );
}
  @UseGuards(SupabaseAuthGuard)
  @ApiBearerAuth()
  @Post('qr/scanner')
  async scannerQR(
  @Body() dto: ScannerQrDto ,@Req() req // 🌟 استخدام كلاس الـ DTO هنا ليتعرف عليه Swagger تلقائياً
) {
  console.log('Données de scan reçues:', dto);
  const studentAuthId = req.user.id
  return this.absenceService.scannerQRCodeEtudiant(
    dto.seanceId,
    studentAuthId,
    
  );
}

  
  @UseGuards(SupabaseAuthGuard)
  @ApiBearerAuth()
  @Get('student-alerts')
  async getMyAlerts(@Req() req: any) {
    const studentAuthId = req.user.id;
    return await this.absenceService.checkStudentAssiduiteAlerts(studentAuthId);
  }

  @UseGuards(SupabaseAuthGuard)
  @ApiBearerAuth()
  @Post('student-alerts/read/:alertId')
  async markAlertAsRead(@Param('alertId', ParseIntPipe) alertId: number) {
    return await this.absenceService.markAlertAsRead(alertId);
  }
}
