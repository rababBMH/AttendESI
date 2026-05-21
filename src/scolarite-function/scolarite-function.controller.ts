import { Controller, Get, Post, Body, Patch, Param, Delete,HttpCode,     
  HttpStatus,  UseGuards, Req, Query, Put, UseInterceptors, UploadedFiles, ParseIntPipe, BadRequestException } from '@nestjs/common';
import { ScolariteFunctionService } from './scolarite-function.service';
import { CreateContactAdminScolariteDto, CreateScolariteFunctionDto, ModifierAbsenceExamenDto } from './dto/create-scolarite-function.dto';
import {   CreateAbsenceExamenDto, FilterEmploiDto, RepondreContactDto, UpdateScolariteFunctionDto } from './dto/update-scolarite-function.dto';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseScolariteGuard } from '../auth-service_de_scolarite/auth/scolarite-supabase.guard';
import { ModifierAppelDto } from '../absence/dto/create-absence.dto';
import { ContacterAdminService } from '../contacter-admin/contacter-admin.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { multerContactConfig } from '../common/config/multer.config';
import * as fs from 'fs';
import * as path from 'path';
import { diskStorage } from 'multer';
import * as fileType from 'file-type'; // npm install file-type
import { v4 as uuidv4 } from 'uuid';
import * as multer from 'multer';

// ─── Multer memoryStorage (vérification magic bytes avant écriture) ────────────
const multerMemoryConfig = {
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 Mo max
  fileFilter: (req: any, file: Express.Multer.File, cb: any) => {
    const allowedExts  = ['.jpg', '.jpeg', '.png', '.pdf'];
    const allowedMimes = [
      'image/jpeg', 'image/jpg', 'image/png',
      'application/pdf', 'application/octet-stream',
    ];
    const ext = path.extname(file.originalname).toLowerCase();

    if (!allowedExts.includes(ext)) {
      return cb(new BadRequestException(`Extension "${ext}" non autorisée (PDF, JPG, PNG uniquement)`), false);
    }
    if (!allowedMimes.includes(file.mimetype)) {
      return cb(new BadRequestException(`Type MIME "${file.mimetype}" non autorisé`), false);
    }

    cb(null, true);
  },
};

@ApiTags('Scolarité-function')   
@Controller('scolarite')
export class ScolariteFunctionController {
  constructor(
    private readonly scolariteFunctionService: ScolariteFunctionService,
    
  ) {}

  @Get('absence/dashboard')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : dashboard principal' })
async getAbsencesDashboard(@Req() req) {
  return this.scolariteFunctionService.getAbsencesDashboard(req.user.id);
}

@Get('absence/dashboard/graphique-absences')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : graphique absences par module' })
@ApiQuery({ name: 'niveau', required: false, description: '1CS | 2CS | 3CS | 1CPI | 2CPI' })
async getGraphiqueAbsences(
  @Req() req,
  @Query('niveau') niveau?: string,
) {
  return this.scolariteFunctionService.getGraphiqueAbsences(req.user.id, niveau);
}

 @Get('get-profile/scolarite')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : profil' })
async getScolariteProfile(@Req() req) {
  return this.scolariteFunctionService.getScolariteProfile(req.user.id);
}

// ─── POST /Contacter-Admin/upload ────────────────────────────────
  // Sélection multiple : le frontend envoie tous les fichiers d'un coup
  // ou peut appeler cet endpoint plusieurs fois (un fichier à la fois).
  // Retourne la liste des infos de chaque fichier uploadé.
  // ════════════════════════════════════════════════════════════════
  //  CONTACTER ADMIN
  // ════════════════════════════════════════════════════════════════

  // ─── 1. Upload temporaire ──────────────────────────────────────
  @Post('contacter-admin/upload')
  @UseGuards(SupabaseScolariteGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Upload temporaire (PDF/JPG/PNG — max 5 Mo, max 5 fichiers)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
      },
    },
  })
  @UseInterceptors(FilesInterceptor('files', 5, multerMemoryConfig))
  async uploadFiles(@UploadedFiles() files: Express.Multer.File[]) {
    return this.scolariteFunctionService.uploadTempFiles(files);
  }

  // ─── 2. Lister fichiers temporaires ───────────────────────────
  // ⚠️ AVANT le DELETE /:filename
  @Get('contacter-admin/upload')
  @UseGuards(SupabaseScolariteGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lister les fichiers temporaires en attente' })
  async listTempFiles() {
    return this.scolariteFunctionService.listTempFiles();
  }

  // ─── 3. Supprimer un fichier temporaire ───────────────────────
  @Delete('contacter-admin/upload/:filename')
  @UseGuards(SupabaseScolariteGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Supprimer un fichier temporaire avant envoi' })
  @ApiParam({ name: 'filename', description: 'Nom UUID du fichier temporaire' })
  async deleteTempFile(@Param('filename') filename: string) {
    return this.scolariteFunctionService.deleteTempFile(filename);
  }


  // ─── 5. ✅ TOUT EN UN — Upload + Create (recommandé) ──────────
  @Post('contacter-admin/send')
  @UseGuards(SupabaseScolariteGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '✅ Upload + envoi en une seule requête (recommandé)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['sujet', 'description'],
      properties: {
        sujet:       { type: 'string', example: 'Problème planning S2' },
        description: { type: 'string', example: 'Le planning du groupe 3 de 2CS n est pas affiché correctement.' },
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
          description: 'Fichiers joints (optionnel)',
        },
      },
    },
  })
  @UseInterceptors(FilesInterceptor('files', 5, multerMemoryConfig))
  async sendContact(
    @UploadedFiles() files: Express.Multer.File[],
    @Body('sujet') sujet: string,
    @Body('description') description: string,
    @Req() req,
  ) {
    if (!sujet || !description) {
      throw new BadRequestException('sujet et description sont obligatoires');
    }
    return this.scolariteFunctionService.sendContact(files, sujet, description, req.user.id);
  }

  @Get('justificatifs/dashboard/graphique-justification')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : graphique justification' })
@ApiQuery({ name: 'typeSeance', required: false, description: 'EXAMEN | SEANCE_NORMALE' })
async getGraphiqueJustification(
  @Req() req,
  @Query('typeSeance') typeSeance?: string,
) {
  return this.scolariteFunctionService.getGraphiqueJustification(
    req.user.id,
    typeSeance?.trim(),  // ✅ trim() ici aussi
  );
}

// ─── Tous les justificatifs (sans filtre) ────────────────────────────────
@Get('justificatifs/all')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : tous les justificatifs sans filtre' })
async getAllJustificatifs(@Req() req) {
  return this.scolariteFunctionService.getAllJustificatifs(req.user.id);
}

// ─── Justificatifs filtrés par search + date ─────────────────────────────
@Get('justificatifs/search')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : justificatifs filtrés (nom étudiant)' })
@ApiQuery({ name: 'search', required: false, description: 'Nom ou prénom étudiant' })
async getJustificatifs(
  @Req() req,
  @Query('search') search?: string,
) {
  return this.scolariteFunctionService.getJustificatifs(req.user.id, search);
}

@Patch('justificatifs/:id/valider')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : valider justificatif' })
async valider(
  @Param('id', ParseIntPipe) id: number,
  @Body('commentaire') commentaire?: string,  // ✅ ajouté
) {
  return this.scolariteFunctionService.validerJustificatif(id, commentaire);
}

@Patch('justificatifs/:id/refuser')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : refuser justificatif' })
async refuser(
  @Param('id', ParseIntPipe) id: number,      // ✅ ParseIntPipe ajouté
  @Body('commentaire') commentaire?: string,
) {
  return this.scolariteFunctionService.refuserJustificatif(id, commentaire);
}

// ─── ⚠️ TOUJOURS EN DERNIER — sinon capture les routes fixes ─────────────
@Get('justificatifs/:id')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : détails justificatif' })
async getDetails(
  @Req() req,
  @Param('id', ParseIntPipe) id: number,
) {
  return this.scolariteFunctionService.getJustificatifDetails(req.user.id, id);
}

// ─── Tous les plannings sans filtre ──────────────────────────────────────
@Get('emploi/planning/all')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: `Scolarité : tous les plannings (niveaux autorisés)` })
async getAllPlanning(@Req() req) {
  return this.scolariteFunctionService.getAllPlanning(req.user.id);
}

@Get('emploi-du-temps')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : emploi du temps filtré par niveau, spécialité' })
async getEmploiDuTemps(@Req() req, @Query() filters?: FilterEmploiDto) {
  const authId: string = req.user.id;

  // ✅ nettoyer les query params pour éviter %0A et espaces parasites
  if (filters?.niveau)     filters.niveau     = filters.niveau.trim();
  if (filters?.specialite) filters.specialite = filters.specialite.trim();

  return this.scolariteFunctionService.getEmploiDuTemps(authId, filters);
}

@Get('examens')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: `Scolarité : tous les examens des niveaux autorisés` })
async getExamens(@Req() req) {
  const authId: string = req.user.id;
  return this.scolariteFunctionService.getExamens(authId);
}

@Get('emploi/specialites')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: `Scolarité : spécialités disponibles par niveau autorisé` })
async getSpecialites(@Req() req) {
  const authId: string = req.user.id;
  return this.scolariteFunctionService.getSpecialitesDisponibles(authId);
}
  
   /**
   * GET /scolarite/absence-examen/filtres
   * Retourne les niveaux, modules (matières), salles et dates disponibles
   * selon les droits du compte scolarité connecté
   */
  @Get('absence-examen/filtres')
  @UseGuards(SupabaseScolariteGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Scolarité : filtres disponibles pour absence examen',
  })
  async getFiltres(@Req() req) {
    return this.scolariteFunctionService.getFiltresExamen(req.user.id);
  }

  /**
   * GET /scolarite/absence-examen/specialites?situation=1CS
   * Retourne les spécialités disponibles pour un niveau donné
   * (certains niveaux n'ont pas de spécialité ex: 1CP, 2CP,1CS)
   */
  @Get('absence-examen/specialites')
  @UseGuards(SupabaseScolariteGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Scolarité : spécialités disponibles pour un niveau',
  })
  @ApiQuery({ name: 'situation', required: true, example: '1CS' })
  async getSpecialitesBySituation(@Query('situation') situation: string) {
    return this.scolariteFunctionService.getSpecialitesBySituation(situation);
  }

  /**
   * GET /scolarite/absence-examen/etudiants
   * Retourne la liste des étudiants filtrés par niveau, matière, salle, date
   * (Les étudiants sont mélangés - pas de groupe pour les examens)
   *
   * @example GET /scolarite/absence-examen/etudiants?situation=1CS&matiereId=3&salle=A02&date=2026-05-10&specialite=ISIL
   */
  @Get('absence-examen/etudiants')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Liste des étudiants pour saisie absence examen' })
@ApiQuery({ name: 'situation', required: true  , example: '2CS'       })
@ApiQuery({ name: 'matiereId', required: true  , example: '5'         })
@ApiQuery({ name: 'salle'    , required: true  , example: 'Amphi C'   })
@ApiQuery({ name: 'date'     , required: true  , example: '2026-05-18'})
@ApiQuery({ name: 'specialite', required: false, example: 'ISI'       })
@ApiQuery({ name: 'search'   , required: false , example: 'Benali'    })
async getEtudiantsExamen(
  @Req() req,
  @Query('situation' ) situation : string,
  @Query('matiereId' ) matiereId : string,
  @Query('salle'     ) salle     : string,
  @Query('date'      ) date      : string,
  @Query('specialite') specialite?: string,
  @Query('search'    ) search?   : string,
) {
  return this.scolariteFunctionService.getEtudiantsPourExamen(
    req.user.id,
    situation,
    parseInt(matiereId),
    salle,
    date,
    specialite?.trim() || undefined,
    search?.trim()     || undefined,
  );
}

  /**
   * POST /scolarite/absence-examen/valider
   * Valide et enregistre les absences d'un examen
   */
  @Post('absence-examen/valider')
  @UseGuards(SupabaseScolariteGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Scolarite : valider les absences d un examen' })
  async validerAbsencesExamen(
    @Req() req,
    @Body() dto: CreateAbsenceExamenDto,
  ) {
    return this.scolariteFunctionService.validerAbsencesExamen(req.user.id, dto);
  }

// Historique du jour + recherche par salle
@Get('absence-examen/historique')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Historique absences examen (1ère date → aujourd\'hui)' })
@ApiQuery({ name: 'salle', required: false, example: 'Amphi C' })
async getHistorique(
  @Req() req,
  @Query('salle') salle?: string,
) {
  return this.scolariteFunctionService.getHistoriqueAbsencesExamen(
    req.user.id,
    salle,
  );
}

// Recherche par étudiant (séparée)
@Get('absence-examen/historique/recherche-etudiant')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Rechercher absences examen par étudiant (nom/prénom/matricule)' })
@ApiQuery({ name: 'q'   , required: true , example: 'Benali'     })
@ApiQuery({ name: 'date', required: false, example: '2026-05-10' })
async rechercherParEtudiant(
  @Req() req,
  @Query('q'   ) q    : string,
  @Query('date') date?: string,
) {
  if (!q?.trim()) {
    throw new BadRequestException('Le paramètre q (nom/prénom/matricule) est requis');
  }
  return this.scolariteFunctionService.rechercherAbsencesExamenParEtudiant(
    req.user.id,
    q.trim(),
    date,
  );
}

// Modifier
@Get('absence-examen/modifier/:absenceId')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Récupérer liste étudiants d\'une absence pour modification' })
@ApiQuery({ name: 'search', required: false, example: 'Benali' })
async getEtudiantsModification(
  @Req() req,
  @Param('absenceId', ParseIntPipe) absenceId: number,
  @Query('search') search?: string,
) {
  return this.scolariteFunctionService.getEtudiantsPourModification(
    req.user.id,
    absenceId,
    search?.trim() || undefined,
  );
}

// Valider la modification
@Patch('absence-examen/modifier/:absenceId')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Modifier absences d\'un examen existant' })
async modifierAbsences(
  @Req() req,
  @Param('absenceId', ParseIntPipe) absenceId: number,
  @Body() dto: ModifierAbsenceExamenDto,
) {
  return this.scolariteFunctionService.modifierAbsencesExamen(
    req.user.id,
    absenceId,
    dto,
  );
}

@Get('contact-admin/messages-admin')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : messages reçus de l\'admin' })
@ApiQuery({ name: 'search', required: false })
async getHistoriqueMessagesAdmin(
  @Req() req,
  @Query('search') search?: string,
) {
  return this.scolariteFunctionService.getHistoriqueMessages(req.user.id, search);
}
// Liste messages admin
@Get('contact-admin/historique')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : messages reçus de l\'admin' })
@ApiQuery({ name: 'search', required: false })
async getHistoriqueAdmin(
  @Req() req,
  @Query('search') search?: string,
) {
  return this.scolariteFunctionService.getHistoriqueMessagesAdmin(
    req.user.id,
    search?.trim(),
  );
}

// Détail message admin
@Get('contact-admin/historique/:contactId')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : détail d\'un message admin' })
async getDetailAdmin(
  @Req() req,
  @Param('contactId', ParseIntPipe) contactId: number,
) {
  return this.scolariteFunctionService.getDetailMessageAdmin(
    req.user.id,
    contactId,
  );
}

// // Répondre à l'admin
// @Post('contact-admin/repondre/:contactId')
// @UseGuards(SupabaseScolariteGuard)
// @ApiBearerAuth()
// @ApiOperation({ summary: 'Scolarité : répondre à l\'admin' })
// async repondreAdmin(
//   @Req() req,
//   @Param('contactId', ParseIntPipe) contactId: number,
//   @Body() dto: RepondreContactDto,
// ) {
//   return this.scolariteFunctionService.repondreAdmin(
//     req.user.id,
//     contactId,
//     dto,
//   );
// }
}