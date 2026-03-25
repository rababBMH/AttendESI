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
  @ApiBearerAuth() // تأكدي من وجود هذا السطر إذا كان هناك قفل في Swagger
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Soumettre un justificatif' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'matiereIds', 'dateAbsenceDebut', 'dateAbsenceFin', 'typeJustification', 'raison'],
      properties: {
        file: { 
          type: 'string', 
          format: 'binary' 
        },
        matiereIds: { 
          type: 'array', 
          items: { type: 'integer' },
          // بدلاً من collectionFormat، نستخدم الوصف لتوضيح التنسيق
          description: 'Envoi multiple d\'identifiants de matières',
          example: [1, 2, 3]
        },
        dateAbsenceDebut: { type: 'string', format: 'date', example: '2026-03-08' },
        dateAbsenceFin: { type: 'string', format: 'date', example: '2026-03-08' },
        typeJustification: { type: 'string', example: 'Médical' },
        raison: { type: 'string', example: 'Grippe' },
      },
    },
  })
  async uploadJustificatif(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any, // استخدمي body: any بدلاً من DTO هنا
    @Req() req: any
  ) {
    const authId = req.user.id || req.user.sub;
    const fileUrl = await this.supabaseServiceJ.uploadFile(file, 'AttendESIfiles');
    return this.justificatifsService.submitJustificatif(body, fileUrl, authId);
  }
  // src/justificatifs/justificatifs.controller.ts

@Patch(':id')
@UseGuards(SupabaseAuthGuard)
@ApiBearerAuth()
@UseInterceptors(FileInterceptor('file'))
@ApiConsumes('multipart/form-data') 
@ApiOperation({ summary: 'Modifier un justificatif' })
@ApiBody({
    schema: {
      type: 'object',
      // تأكدي من تطابق هذه الحقول مع ما يرسله الطالب
      required: ['file', 'matiereIds', 'dateAbsenceDebut', 'dateAbsenceFin', 'typeJustification', 'raison'],
      properties: {
        file: { type: 'string', format: 'binary', description: 'Nouveau fichier justificatif' }, 
        matiereIds: {
          type: 'array',
          items: { type: 'integer' },
          example: [1, 2, 3]
        },
        dateAbsenceDebut: { type: 'string', format: 'date', example: '2026-03-08' },
        dateAbsenceFin: { type: 'string', format: 'date', example: '2026-03-09' },
        typeJustification: { type: 'string', example: 'Médical' },
        raison: { type: 'string', example: 'Grippe sévère' },
      },
    },
  })
async update(
  @Param('id') id: string,
  @Body() dto: any, // استخدام any لفك التعارض
  @UploadedFile() file: Express.Multer.File,
  @Req() req: any
) {
  // استخراج authId بشكل آمن
  const authId = req.user.id || req.user.sub;
  
  // رفع الملف الجديد
  const fileUrl = await this.supabaseServiceJ.uploadFile(file, 'AttendESIfiles');
  
  // إرسال البيانات للتحديث
  return this.justificatifsService.updateJustificatif(+id, dto, authId, fileUrl);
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