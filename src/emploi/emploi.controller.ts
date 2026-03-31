import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, UseGuards, Req } from '@nestjs/common';
import { EmploiService } from './emploi.service';
import { CreateEmploiDto } from './dto/create-emploi.dto';
import { UpdateEmploiDto } from './dto/update-emploi.dto';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { SupabaseProfGuard } from '../auth-prof/auth/prof-supabase.guard';
@ApiTags('Emploi du Temps')
@Controller('emploi')
export class EmploiController {
  constructor(private readonly emploiService: EmploiService) {}
@Post('upload-excel')
  @ApiOperation({ summary: 'Importer le planning via Excel' })
  @ApiConsumes('multipart/form-data') 
  @ApiBody({
    description: 'Fichier Excel contenant le planning de l\'ESI-SBA',
    schema: {
      type: 'object',
      properties: {
        file: { 
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    return await this.emploiService.importFromExcel(file);
  }
 
  // src/emploi/emploi.controller.ts
  @Get('my-schedule')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard) 
  @ApiOperation({ summary: 'Récupérer l\'emploi du temps de l\'étudiant connecté' })
  @ApiResponse({ status: 200, description: 'Emploi du temps récupéré avec succès.' })
  @ApiResponse({ status: 404, description: 'Étudiant non trouvé.' })
  async getMySchedule(@Req() req: any) {
    const studentId = req.user.id; 
    return await this.emploiService.getStudentSchedule(studentId);
  }

  @Post('upload-excel-exams')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Importer le calendrier des examens via Excel' })
  @ApiResponse({ status: 200, description: 'Calendrier des examens importé avec succès.' })
  @ApiResponse({ status: 400, description: 'Erreur lors de l\'importation du calendrier des examens.' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadExams(@UploadedFile() file: Express.Multer.File) {
    return await this.emploiService.importExamsFromExcel(file);
  }

  @Get('my-exams')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard) 
  @ApiOperation({ summary: 'Récupérer les examens de l\'étudiant' })
  @ApiResponse({ status: 200, description: 'Liste des examens récupérée avec succès.' })
  @ApiResponse({ status: 404, description: 'Étudiant non trouvé.' })
  async getMyExams(@Req() req: any) {
    return await this.emploiService.getStudentExams(req.user.id);
  }

  @Post('upload-excel-examsRemplacement')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Importer le calendrier des examens via Excel' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadExamsRemplacement(@UploadedFile() file: Express.Multer.File) {
    return await this.emploiService.importExamsFromExcel(file);
  }

  @Get('my-exams-remplacement')
  @ApiBearerAuth()
  @UseGuards(SupabaseAuthGuard) 
  @ApiOperation({ summary: 'Récupérer les examens de remplacement de l\'étudiant' })
  @ApiResponse({ status: 200, description: 'Liste des examens de remplacement récupérée avec succès.' })
  @ApiResponse({ status: 404, description: 'Étudiant non trouvé.' })
  async getMyExamsRemplacement(@Req() req: any) {
    return await this.emploiService.getStudentExamsRemplacement(req.user.id);
  }

  @Get('enseignant/mon-emploi')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard) 
  @ApiOperation({ summary: 'Récupérer l\'emploi du temps de l\'enseignant connecté' })
  @ApiResponse({ status: 200, description: 'Emploi du temps récupéré avec succès.' })
  @ApiResponse({ status: 404, description: 'Enseignant non trouvé.' })
  @ApiResponse({status:401 , description: 'Non autorisé.'})
  async getProfessorSchedule(@Req() req) {
  return this.emploiService.getProfessorSchedule(req.user.id);
}

  @Get('enseignant/mes-examens')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard) 
  @ApiOperation({ summary: 'Récupérer les examens (Responsable/Surveillant) de l\'enseignant' })
  @ApiResponse({ status: 200, description: 'Liste des examens récupérée avec les noms des collègues.' })
  @ApiResponse({ status: 404, description: 'Enseignant non trouvé.' })
  @ApiResponse({status:401 , description: 'Non autorisé.'})
  async getProfessorExams(@Req() req: any) {
    return await this.emploiService.getProfessorExams(req.user.id);
  }

  @Get('enseignant/mes-examensRemplacement')
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard) 
  @ApiOperation({ summary: 'Récupérer les remplacements (Responsable/Surveillant) de l\'enseignant' })
  @ApiResponse({ status: 200, description: 'Liste des remplacements récupérée avec les noms des collègues.' })
  @ApiResponse({ status: 404, description: 'Enseignant non trouvé.' })
  @ApiResponse({status:401 , description: 'Non autorisé.'})
  async getProfessorRemplacements(@Req() req: any) {
    return await this.emploiService.getProfessorRemplacements(req.user.id);
  }

}


