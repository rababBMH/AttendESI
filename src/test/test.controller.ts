import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Query, ParseArrayPipe, HttpStatus } from '@nestjs/common';
import { TestService } from './test.service';
import { CreateTestDto } from './dto/create-test.dto';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags ,ApiBody} from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth-student/auth/supabase/supabase.guard';
import { SupabaseProfGuard } from '../auth-prof/auth/prof-supabase.guard';

@ApiTags('Envoyer_Test')
@Controller('test')
export class TestController {
  absenceService: any;
  constructor(private readonly testService: TestService) {}

@ApiBearerAuth()
@UseGuards(SupabaseProfGuard)
@Get('matieres-communes/:niveau/:specialite')
@ApiOperation({ summary: 'Obtenir les matières communes à plusieurs groupes' })
@ApiResponse({ status: HttpStatus.OK, description: 'Liste des matières communes récupérée avec succès.' })
@ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Paramètres de requête invalides.' })
@ApiQuery({ name: 'groupes', type: [String], description: 'Ex: ?groupes=1&groupes=2' })
async getMatieresCommunes(
  @Param('niveau') niveau: string,
  @Param('specialite') specialite: string,
  @Query('groupes') groupes: string | string[], // يستقبل فوج واحد أو مصفوفة
  @Req() req: any
) {
  const profAuthId = req.user.id; // UUID من Supabase

  // تحويل القيمة إلى مصفوفة دائماً لتجنب أخطاء النوع
  const groupesArray = Array.isArray(groupes) 
    ? groupes 
    : [groupes];

  if (!groupesArray || groupesArray.length === 0) {
    return [];
  }

  return await this.testService.getMatieresByNiveauGroupsAndProf(
    niveau,
    specialite,
    groupesArray,
    profAuthId
  );
} 
  @ApiBearerAuth()
  @UseGuards(SupabaseProfGuard)
  @ApiOperation({ summary: 'Créer un test et envoyer une notification' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Le test a été créé et la notification envoyée avec succès.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Données invalides.' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Conflit d\'horaire.' })
  @Post()
  create(@Body() createTestDto: CreateTestDto, @Req() req: any) {
    const profAuthId = req.user.id || req.user.sub;
    return this.testService.create(createTestDto, profAuthId);
  }
  @Get('eligible-absents')
  @UseGuards(SupabaseProfGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Liste des étudiants absents avec justificatif valide' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Liste des étudiants absents récupérée avec succès.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Paramètres de requête invalides.' })
  @ApiQuery({ name: 'groupIds', type: [Number], description: 'Liste des IDs de groupes' })
  async getEligible(
    @Query('matiereId') matiereId: string,
    @Query('dateAbsence') dateAbsence: string,
    @Query('niveau') niveau: string,
    @Query('specialite') specialite: string,
    @Query('groupIds', new ParseArrayPipe({ items: Number, separator: ',' })) groupIds: number[]
  ) {
    return this.testService.getEligibleAbsentsForRemplacement(
      +matiereId,
      dateAbsence,
      niveau,
      specialite,
      groupIds,
    );
  }

  @Post('remplacement')
  @UseGuards(SupabaseProfGuard)
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Créer un test de remplacement et notifier les étudiants ciblés',
    description: 'Enregistre un test de type "Remplacement", l’affecte à une salle et envoie une notification push aux IDs étudiants fournis.'
  })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Le remplacement a été créé et les notifications envoyées avec succès.' 
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Token invalide ou expiré.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Données invalides (ex: format de date incorrect).' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['titre', 'matiereId', 'date', 'heureDebut', 'heureFin', 'salle', 'niveau', 'groupIds', 'targetStudentIds'],
      properties: {
        titre: { type: 'string', example: 'Remplacement Contrôle Machine Learning' },
        matiereId: { type: 'integer', example: 5 },
        date: { type: 'string', format: 'date', example: '2026-03-25' },
        dateAbsence: { type: 'string', format: 'date', example: '2026-03-20' },
        heureDebut: { type: 'string', example: '09:00' },
        heureFin: { type: 'string', example: '10:30' },
        salle: { type: 'string', example: 'Amphi C' },
        niveau: { type: 'string', example: '4 ème année' },
        specialite: { type: 'string', example: 'IASD' },
        groupIds: { 
          type: 'array', 
          items: { type: 'integer' }, 
          example: [1, 2],
          description: 'Liste des IDs des groupes concernés'
        },
        targetStudentIds: { 
          type: 'array', 
          items: { type: 'string' }, 
          example: ['auth_id_1', 'auth_id_2'],
          description: 'Liste des IDs uniques (Supabase Auth ID) des étudiants bénéficiant du remplacement'
        }
      }
    }
  })
  async createRemplacement(@Body() dto: any, @Req() req: any) {
    const profAuthId = req.user.id || req.user.sub;
    return this.testService.createRemplacement(dto, profAuthId);
  }
 }