import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Query, Put, UseInterceptors, UploadedFiles, ParseIntPipe, BadRequestException } from '@nestjs/common';
import { ScolariteFunctionService } from './scolarite-function.service';
import { CreateContactAdminScolariteDto, CreateScolariteFunctionDto } from './dto/create-scolarite-function.dto';
import { FilterPlanningDto, UpdateScolariteFunctionDto } from './dto/update-scolarite-function.dto';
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

  // ─── 4. Créer contact (temp → final + vider temp) ─────────────
  @Post('contacter-admin/create')
  @UseGuards(SupabaseScolariteGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Envoyer via URLs temp (déplace temp → final, vide le dossier temp)" })
  async createContact(@Body() dto: CreateContactAdminScolariteDto, @Req() req) {
    const result = await this.scolariteFunctionService.createContact(dto, req.user.id);
    await this.scolariteFunctionService.clearTempFolder();
    return result;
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
  return this.scolariteFunctionService.getGraphiqueJustification(req.user.id, typeSeance);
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
@ApiOperation({ summary: 'Scolarité : justificatifs filtrés (nom étudiant + date)' })
@ApiQuery({ name: 'search', required: false, description: 'Nom ou prénom étudiant' })
@ApiQuery({ name: 'date',   required: false, description: 'Date absence (YYYY-MM-DD)' })
async getJustificatifs(
  @Req() req,
  @Query('search') search?: string,
  @Query('date')   date?: string,
) {
  return this.scolariteFunctionService.getJustificatifs(req.user.id, search, date);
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
async getAllPlanning(@Req() req: any) {
  return this.scolariteFunctionService.getAllPlanning(req.user.id);
}

// ─── Planning filtré ──────────────────────────────────────────────────────
@Get('emploi/planning') 
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: `Scolarité : planning filtré par niveau et/ou type` })
@ApiQuery({ name: 'niveau',     required: false, description: `Ex: 1CS, 2CS, 3CS` })
@ApiQuery({ name: 'type',       required: false, description: `emploi_du_temps | examen | all` })
@ApiQuery({ name: 'specialite', required: false, description: `Ex: GL, SIW` })
@ApiQuery({ name: 'semestre',   required: false, description: `Ex: S1, S2` })
async getPlanning(@Req() req, @Query() filters?: FilterPlanningDto) {
  return this.scolariteFunctionService.getPlanning(req.user.id, filters);
}

@Get('emploi/niveaux')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: `Scolarité : niveaux autorisés de l'agent connecté` })
async getNiveaux(@Req() req) {
  const authId: string = req.user.id;
  const niveaux = await this.scolariteFunctionService.getNiveauxAutorises(authId);
  return { niveaux_autorises: niveaux };
}

@Get('emploi/specialites')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: `Scolarité : spécialités disponibles par niveau autorisé` })
async getSpecialites(@Req() req) {
  const authId: string = req.user.id;
  return this.scolariteFunctionService.getSpecialitesDisponibles(authId);
}
  
}
