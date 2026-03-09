import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, UseGuards, Req } from '@nestjs/common';
import { EmploiService } from './emploi.service';
import { CreateEmploiDto } from './dto/create-emploi.dto';
import { UpdateEmploiDto } from './dto/update-emploi.dto';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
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
  async getMySchedule(@Req() req: any) {
    const studentId = req.user.id; 
    return await this.emploiService.getStudentSchedule(studentId);
  }
}

