import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Query, Put, UseInterceptors, UploadedFiles, ParseIntPipe, BadRequestException } from '@nestjs/common';
import { ScolariteFunctionService } from './scolarite-function.service';
import { CreateScolariteFunctionDto } from './dto/create-scolarite-function.dto';
import { UpdateScolariteFunctionDto } from './dto/update-scolarite-function.dto';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseScolariteGuard } from '../auth-service_de_scolarite/auth/scolarite-supabase.guard';
import { ModifierAppelDto } from '../absence/dto/create-absence.dto';
import { ContacterAdminService } from '../contacter-admin/contacter-admin.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { multerContactConfig } from '../common/config/multer.config';
import { CreateContactAdminScolariteDto } from '../contacter-admin/dto/create-contacter-admin.dto';
import * as fs from 'fs';
import * as path from 'path';
import { diskStorage } from 'multer';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { v4 as uuidv4 } from 'uuid';
import { FilterPlanningDto } from '../emploi/dto/update-emploi.dto';

// ─── Configuration Multer ──────────────────────────────────────────────────────
const multerConfig = diskStorage({
  destination: './uploads/contact/temp',
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname).toLowerCase()}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req: any, file: Express.Multer.File, cb: any) => {
  const allowedMimes = [
    'image/jpeg',
    'image/jpg',        // ← ajouté : certains clients (Windows/mobile) envoient ça
    'image/png',
    'application/pdf',
    'application/octet-stream', // ← ajouté : fallback pour PDF mal typés
  ];

  const allowedExts = ['.jpg', '.jpeg', '.png', '.pdf'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMimes.includes(file.mimetype) || allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(
      new BadRequestException('Type de fichier non autorisé (PDF, JPG, PNG uniquement)'),
      false,
    );
  }
};

@Controller()
export class ScolariteFunctionController {
  constructor(
    private readonly scolariteFunctionService: ScolariteFunctionService,
  ) {}

  @Get('absence/scolarite/dashboard')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : dashboard principal' })
async getAbsencesDashboard(@Req() req) {
  return this.scolariteFunctionService.getAbsencesDashboard(req.user.id);
}

@Get('absence/scolarite/dashboard/graphique-absences')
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

// ─── POST /Contacter-Admin/scolarite/upload ────────────────────────────────
  // Sélection multiple : le frontend envoie tous les fichiers d'un coup
  // ou peut appeler cet endpoint plusieurs fois (un fichier à la fois).
  // Retourne la liste des infos de chaque fichier uploadé.
  @Post('contacter-admin/scolarite/upload')
  @UseGuards(SupabaseScolariteGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Upload temporaire de fichiers (PDF, JPG, PNG — max 5 Mo / fichier, max 5 fichiers)',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FilesInterceptor('files', 5, {        // 'files' = nom du champ FormData
      storage: multerConfig,
      fileFilter,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadFiles(@UploadedFiles() files: Express.Multer.File[]) {
    return this.scolariteFunctionService.uploadTempFiles(files);
  }
 
  // ─── DELETE /Contacter-Admin/scolarite/upload/:filename ───────────────────
  // ⚠️ DOIT être AVANT le DELETE /:id pour ne pas être capturé par lui
  // Appelé quand l'utilisateur clique ✕ sur un fichier avant envoi
  @Delete('contacter-admin/scolarite/upload/:filename')
  @UseGuards(SupabaseScolariteGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Supprimer un fichier temporaire avant envoi' })
  @ApiParam({ name: 'filename', description: 'Nom UUID du fichier temporaire' })
  async deleteTempFile(@Param('filename') filename: string) {
    return this.scolariteFunctionService.deleteTempFile(filename);
  }
 
  // ─── POST /Contacter-Admin/scolarite/create ───────────────────────────────
  // Envoi final : déplace les fichiers temp → final et crée l'entrée BDD
  @Post('contacter-admin/scolarite/create')
  @UseGuards(SupabaseScolariteGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Envoyer le message à l'admin (avec pièces jointes)" })
  async createContact(
    @Body() dto: CreateContactAdminScolariteDto,
    @Req() req: any,
  ) {
    return this.scolariteFunctionService.createContact(dto, req.user.id);
  }
 
  @Get('justificatifs/scolarite/dashboard/graphique-justification')
@UseGuards(SupabaseScolariteGuard)
@ApiTags('Justificatifs')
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
@Get('justificatifs/scolarite/all')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiTags('Justificatifs')
@ApiOperation({ summary: 'Scolarité : tous les justificatifs sans filtre' })
async getAllJustificatifs(@Req() req) {
  return this.scolariteFunctionService.getAllJustificatifs(req.user.id);
}

// ─── Justificatifs filtrés par search + date ─────────────────────────────
@Get('justificatifs/scolarite/search')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiTags('Justificatifs')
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
@Patch('justificatifs/scolarite/:id/valider')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiTags('Justificatifs')
@ApiOperation({ summary: 'Scolarité : valider justificatif' })
async valider(
  @Param('id', ParseIntPipe) id: number,
  @Body('commentaire') commentaire?: string,  // ✅ ajouté
) {
  return this.scolariteFunctionService.validerJustificatif(id, commentaire);
}

@Patch('justificatifs/scolarite/:id/refuser')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiTags('Justificatifs')
@ApiOperation({ summary: 'Scolarité : refuser justificatif' })
async refuser(
  @Param('id', ParseIntPipe) id: number,      // ✅ ParseIntPipe ajouté
  @Body('commentaire') commentaire?: string,
) {
  return this.scolariteFunctionService.refuserJustificatif(id, commentaire);
}

// ─── ⚠️ TOUJOURS EN DERNIER — sinon capture les routes fixes ─────────────
@Get('justificatifs/scolarite/:id')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiTags('Planning')
@ApiTags('Justificatifs')
@ApiOperation({ summary: 'Scolarité : détails justificatif' })
async getDetails(
  @Req() req,
  @Param('id', ParseIntPipe) id: number,
) {
  return this.scolariteFunctionService.getJustificatifDetails(req.user.id, id);
}

// ─── Tous les plannings sans filtre ──────────────────────────────────────
@Get('emploi/scolarite/planning/all')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiTags('Planning')
@ApiOperation({ summary: `Scolarité : tous les plannings (niveaux autorisés)` })
async getAllPlanning(@Req() req: any) {
  return this.scolariteFunctionService.getAllPlanning(req.user.id);
}

// ─── Planning filtré ──────────────────────────────────────────────────────
@Get('emploi/scolarite/planning') 
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiTags('Planning')
@ApiOperation({ summary: `Scolarité : planning filtré par niveau et/ou type` })
@ApiQuery({ name: 'niveau',     required: false, description: `Ex: 1CS, 2CS, 3CS` })
@ApiQuery({ name: 'type',       required: false, description: `emploi_du_temps | examen | all` })
@ApiQuery({ name: 'specialite', required: false, description: `Ex: GL, SIW` })
@ApiQuery({ name: 'semestre',   required: false, description: `Ex: S1, S2` })
async getPlanning(@Req() req, @Query() filters?: FilterPlanningDto) {
  return this.scolariteFunctionService.getPlanning(req.user.id, filters);
}

@Get('emploi/scolarite/niveaux')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiTags('Planning')
@ApiOperation({ summary: `Scolarité : niveaux autorisés de l'agent connecté` })
async getNiveaux(@Req() req) {
  const authId: string = req.user.id;
  const niveaux = await this.scolariteFunctionService.getNiveauxAutorises(authId);
  return { niveaux_autorises: niveaux };
}

@Get('emploi/scolarite/specialites')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiTags('Planning')
@ApiOperation({ summary: `Scolarité : spécialités disponibles par niveau autorisé` })
async getSpecialites(@Req() req) {
  const authId: string = req.user.id;
  return this.scolariteFunctionService.getSpecialitesDisponibles(authId);
}
  
}
