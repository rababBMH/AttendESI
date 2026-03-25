import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, UseInterceptors, UploadedFile, Req, ParseIntPipe, Query } from '@nestjs/common';
import { SupabaseServiceJ, JustificatifsService} from './justificatifs.service';
import { CreateJustificatifDto } from './dto/create-justificatif.dto';
import { UpdateJustificatifDto } from './dto/update-justificatif.dto';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { SupabaseScolariteGuard } from '../auth-service_de_scolarite/auth/service-supabase.guard';

@ApiTags('Justificatifs')
@ApiBearerAuth()
@Controller('justificatifs')
export class JustificatifsController {
  constructor(
    private readonly supabaseService: SupabaseService, 
    private readonly supabaseServiceJ: SupabaseServiceJ,
    private readonly justificatifsService: JustificatifsService 
  ) {}

  @Post('upload')
  @UseGuards(SupabaseAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data') 
  @ApiOperation({ summary: 'Soumettre un justificatif d\'absence' })
  @ApiResponse({ status: 201, description: 'Justificatif soumis avec succès.' })
  @ApiResponse({ status: 400, description: 'Requête invalide.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'matiere', 'dateAbsence', 'typeJustification', 'raison', 'status'],
      properties: {
        file: { type: 'string', format: 'binary' }, 
        matiere: { type: 'string', example: 'Networking' },
        dateAbsence: { type: 'string', format: 'date', example: '2026-03-08' },
        typeJustification: { type: 'string', example: 'Médical' },
        raison: { type: 'string', example: 'Grippe sévère' },
        //status: { type: 'string', example: 'EN_ATTENTE' }
      },
    },
  })
  async uploadJustificatif(
    @Body() dto: CreateJustificatifDto, 
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any
  ) {
    const authId = req.user.id || req.user.sub;
    const fileUrl = await this.supabaseServiceJ.uploadFile(file, 'AttendESIfiles');
    return this.justificatifsService.submitJustificatif(dto, fileUrl, authId);
  }

  // src/justificatifs/justificatifs.controller.ts

@Patch(':id')
@UseGuards(SupabaseAuthGuard)
@ApiBearerAuth()
@UseInterceptors(FileInterceptor('file'))
@ApiConsumes('multipart/form-data') 
@ApiOperation({ summary: 'Modifier un justificatif' })
@ApiResponse({ status: 200, description: 'Justificatif modifié avec succès.' })
@ApiResponse({ status: 401, description: 'Non autorisé.' })
@ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'matiere', 'dateAbsence', 'typeJustification', 'raison', 'status'],
      properties: {
        file: { type: 'string', format: 'binary' }, 
        matiere: { type: 'string', example: 'Networking' },
        dateAbsence: { type: 'string', format: 'date', example: '2026-03-08' },
        typeJustification: { type: 'string', example: 'Médical' },
        raison: { type: 'string', example: 'Grippe sévère' },
        //status: { type: 'string', example: 'EN_ATTENTE' }
      },
    },
  })
async update(
  @Param('id') id: string,
  @Body() dto: UpdateJustificatifDto,
  @UploadedFile() file: Express.Multer.File,
  @Req() req: any
  
) {
   const fileUrl = await this.supabaseServiceJ.uploadFile(file, 'AttendESIfiles');
  return this.justificatifsService.updateJustificatif(+id, dto, req.user.id,fileUrl);
}

@Delete(':id')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@ApiOperation({ summary: 'Annuler/Supprimer un justificatif' })
@ApiResponse({ status: 200, description: 'Justificatif supprimé avec succès.' })
@ApiResponse({ status: 401, description: 'Non autorisé.' })
async remove(@Param('id') id: string, @Req() req: any) {
  return this.justificatifsService.deleteJustificatif(+id, req.user.id);
}

@Get('my-justificatifs')
@UseGuards(SupabaseAuthGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Récupérer la liste de mes justificatifs' })
@ApiResponse({ status: 200, description: 'Liste des justificatifs récupérée avec succès.' })
@ApiResponse({ status: 401, description: 'Non autorisé.' })
async getMyJustificatifs(@Req() req: any) {
  return this.justificatifsService.findByStudent(req.user.id);
}

// src/matieres/matieres.controller.ts

@Get('GetMatieres')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@ApiOperation({ summary: 'Afficher les modules selon le niveau et la spécialité' })
@ApiResponse({ status: 200, description: 'Liste des modules récupérée avec succès.' })
@ApiResponse({ status: 401, description: 'Non autorisé.' })
async getModulesBySituation(@Req() req: any) {
  return this.justificatifsService.getMatieresBySituation(req.user.id);
}

//scolairite

@Get('scolarite/dashboard/graphique-justification')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : graphique justification' })
@ApiQuery({ name: 'typeSeance', required: false, description: 'EXAMEN | SEANCE_NORMALE' })
async getGraphiqueJustification(
  @Req() req,
  @Query('typeSeance') typeSeance?: string,
) {
  return this.justificatifsService.getGraphiqueJustification(req.user.id, typeSeance);
}

@Get('scolarite/all')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : liste justificatifs' })
@ApiQuery({ name: 'search', required: false })
@ApiQuery({ name: 'date',   required: false })
async getAllJustificatifs(
  @Req() req,
  @Query('search') search?: string,
  @Query('date')   date?: string,
) {
  return this.justificatifsService.getAllJustificatifs(req.user.id, search, date);
}

@Patch('scolarite/:id/valider')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : valider justificatif' })
async valider(
  @Param('id', ParseIntPipe) id: number,
  @Body('commentaire') commentaire?: string,  // ✅ ajouté
) {
  return this.justificatifsService.validerJustificatif(id, commentaire);
}

@Patch('scolarite/:id/refuser')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : refuser justificatif' })
async refuser(
  @Param('id', ParseIntPipe) id: number,      // ✅ ParseIntPipe ajouté
  @Body('commentaire') commentaire?: string,
) {
  return this.justificatifsService.refuserJustificatif(id, commentaire);
}

// ─── ⚠️ TOUJOURS EN DERNIER — sinon capture les routes fixes ─────────────
@Get('scolarite/:id')
@UseGuards(SupabaseScolariteGuard)
@ApiBearerAuth()
@ApiOperation({ summary: 'Scolarité : détails justificatif' })
async getDetails(
  @Req() req,
  @Param('id', ParseIntPipe) id: number,
) {
  return this.justificatifsService.getJustificatifDetails(req.user.id, id);
}
}