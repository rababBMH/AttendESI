import { Controller, Get, Post, Body, Patch, Param, Delete, Query, BadRequestException, InternalServerErrorException, UseGuards, Req, HttpException, HttpStatus, UploadedFile, UseInterceptors } from '@nestjs/common';
import { AdminService } from './admin.service';
import { ArchiveStudentDto, ConfigurerSeuilDto, CreateEtudiantDto, CreateProfDto, CreateScolariteDto, ExclusionActionDto, SendReplyDto, UpdateEtudiantDto, UpdateProfDto, UpdateScolariteDto } from './dto/create-admin.dto';
import { PrismaService } from '../prisma.service';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SupabaseAdminGuard } from '../auth-admin/auth/admin-supabase.guard';
import { FileInterceptor } from '@nestjs/platform-express';
@ApiBearerAuth()
@UseGuards(SupabaseAdminGuard)
@Controller('admin/dashboard')
export class AdminController {
  constructor(private readonly adminService: AdminService, private readonly prisma: PrismaService) {}

  // ========== Dashboard ==========
  @Get('stats')
  @ApiOperation({ summary: 'Récupérer les statistiques du tableau de bord' })
  @ApiResponse({ status: 200, description: 'Statistiques récupérées avec succès.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async getDashboard() {
    return await this.adminService.getDashboardData();
  }

  @Get('dashboard/filters/niveaux')
  @ApiOperation({ summary: 'Récupérer la liste des niveaux disponibles pour le filtre' })
  @ApiResponse({ status: 200, description: 'Niveaux récupérés avec succès.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async getNiveaux() {
    return await this.adminService.getAvailableNiveaux();
  }

  @Get('dashboard/filters/specialites')
  @ApiOperation({ summary: 'Récupérer la liste des spécialités disponibles pour le filtre' })
  @ApiResponse({ status: 200, description: 'Spécialités récupérées avec succès.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async getSpecialites() {
    return await this.adminService.getAvailableSpecialites();
  }

  @Get('dashboard/absences-chart')
  @ApiOperation({ summary: "Récupérer les données du graphique d'absences par module" })
  @ApiResponse({ status: 200, description: 'Données du graphique récupérées avec succès.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async getChartData(
    @Query('niveau') niveau: string,
    @Query('specialite') specialite: string | null,
  ) {
    const spec = (specialite === 'null' || !specialite) ? null : specialite;
    return await this.adminService.getAbsencesByModules(niveau, spec);
  }
}

  // ========== Etudiants ==========
@UseGuards(SupabaseAdminGuard)
@ApiBearerAuth()
  @Controller('admin/etudiants')
  export class AdminControllerEtudiants {
      constructor(private readonly adminService: AdminService, private readonly prisma: PrismaService) {}

  @Get('liste')
  @ApiOperation({ summary: 'Lister les étudiants ordonnés' })
  @ApiResponse({ status: 200, description: 'Liste des étudiants récupérée.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async getStudents() {
    return await this.adminService.getOrderedStudents();
  }

  @Post('archive')
  @ApiOperation({ summary: 'Archiver un étudiant' })
  @ApiResponse({ status: 200, description: "Étudiant archivé avec succès." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async archiveStudent(@Body() archiveDto: ArchiveStudentDto) {
    return await this.adminService.archiveStudent(archiveDto.authId);
  }

  @Get('archives')
  @ApiOperation({ summary: "Récupérer la liste des étudiants archivés" })
  @ApiResponse({ status: 200, description: 'Archives récupérées avec succès.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async getArchives() {
    return await this.adminService.getArchivedList();
  }

  @Post('restore')
  @ApiOperation({ summary: "Restaurer un étudiant depuis l'archive" })
  @ApiResponse({ status: 200, description: "Étudiant restauré avec succès." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async restore(@Body() archiveDto: ArchiveStudentDto) {
    return await this.adminService.restoreStudent(archiveDto.authId);
  }

  @Delete('archive/delete')
  @ApiOperation({ summary: "Supprimer un étudiant de l'archive" })
  @ApiResponse({ status: 200, description: "Suppression depuis l'archive réussie." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async deleteFromArchive(@Body() archiveDto: ArchiveStudentDto) {
    return await this.prisma.archive.delete({
      where: { authId: archiveDto.authId },
    });
  }

  @Delete('delete')
  @ApiOperation({ summary: "Supprimer définitivement un étudiant actif" })
  @ApiResponse({ status: 200, description: "Étudiant supprimé avec succès." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async deleteStudent(@Body() archiveDto: ArchiveStudentDto) {
    return await this.prisma.etudiant.delete({
      where: { auth_id: archiveDto.authId },
    });
  }

  @Patch(':authId')
  @ApiOperation({ summary: "Modifier les informations et le mot de passe d'un étudiant" })
  @ApiResponse({ status: 200, description: "Profil étudiant mis à jour." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async updateEtudiant(
    @Param('authId') authId: string,
    @Body() updateData: UpdateEtudiantDto
  ) {
    try {
      const result = await this.adminService.updateEtudiantWithPassword(authId, updateData);
      return {
        success: true,
        message: "Profil étudiant mis à jour avec succès",
        data: result
      };
    } catch (error) {
      throw new BadRequestException("Échec de la mise à jour : " + error);
    }
  }

  @Patch('archives/:authId')
  @ApiOperation({ summary: "Modifier un étudiant archivé" })
  @ApiResponse({ status: 200, description: "Profil étudiant (archivé) mis à jour." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async updateEtudiantArchivees(
    @Param('authId') authId: string,
    @Body() updateData: UpdateEtudiantDto
  ) {
    try {
      const result = await this.adminService.updateEtudiantArchivees(authId, updateData);
      return {
        success: true,
        message: "Profil étudiant (archivé) mis à jour avec succès",
        data: result
      };
    } catch (error) {
      throw new BadRequestException("Échec de la mise à jour : " + error);
    }
  }

  @Post('creerCompte')
  @ApiOperation({ summary: 'Créer un nouveau compte étudiant' })
  @ApiResponse({ status: 200, description: "Compte étudiant créé avec succès." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async create(@Body() createData: CreateEtudiantDto) {
    try {
      const result = await this.adminService.createEtudiant(createData);
      return {
        success: true,
        message: "Compte étudiant créé avec succès a ESI-SBA",
        data: result
      };
    } catch (error) {
      throw new BadRequestException("Impossible de créer le compte : " + error);
    }
  }
  }
  // ========== Enseignants ==========
@UseGuards(SupabaseAdminGuard)
@ApiBearerAuth()
  @Controller('admin/enseignants')
  export class AdminControllerEnseignants {
    constructor(private readonly adminService: AdminService, private readonly prisma: PrismaService) {}

  @Get('liste')
  @ApiOperation({
    summary: 'Récupérer la liste des enseignants avec leurs modules',
    description: 'Récupère tous les enseignants et leurs matières.'
  })
  @ApiResponse({ status: 200, description: 'Liste des enseignants récupérée.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async getEnseignants() {
    try {
      return await this.adminService.getAllEnseignantsWithModules();
    } catch (error) {
      console.error("Erreur lors de la récupération des enseignants:", error);
      throw new InternalServerErrorException("Une erreur est survenue lors du chargement de la liste des professeurs de l'ESI-SBA.");
    }
  }

  @Get('archives')
  @ApiOperation({ summary: "Afficher la liste des enseignants archivés avec leurs anciens modules" })
  @ApiResponse({ status: 200, description: 'Archives des enseignants récupérées.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async getArchivesProf() {
    try {
      const data = await this.adminService.getEnseignantsArchivesWithModules();
      return { success: true, data };
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  @Post('archive')
  @ApiOperation({ summary: 'Archiver un enseignant' })
  @ApiResponse({ status: 200, description: "Enseignant archivé avec succès." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async archiveEnseignant(@Body() archiveDto: ArchiveStudentDto) {
    try {
      await this.adminService.archiveEnseignant(archiveDto.authId);
      return { message: "L'enseignant a été archivé avec succès." };
    } catch (error) {
      throw new BadRequestException("Erreur lors de l'archivage : " + error);
    }
  }

  @Post('restore')
  @ApiOperation({ summary: 'Désarchiver un enseignant' })
  @ApiResponse({ status: 200, description: "Enseignant restauré avec succès." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async restoreProf(@Body() archiveDto: ArchiveStudentDto) {
    try {
      const result = await this.adminService.restoreEnseignant(archiveDto.authId);
      return { message: "L'enseignant a été restauré avec succès.", data: result };
    } catch (error) {
      throw new BadRequestException("Impossible de désarchiver l'enseignant : " + error);
    }
  }

  @Post('creerCompte')
  @ApiOperation({ summary: 'Créer un compte enseignant' })
  @ApiResponse({ status: 200, description: "Compte enseignant créé avec succès." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async createProf(@Body() createData: CreateProfDto) {
    try {
      const result = await this.adminService.createProf(createData);
      return {
        success: true,
        message: "Compte prof créé avec succès à ESI-SBA",
        data: result
      };
    } catch (error) {
      throw new BadRequestException("Impossible de créer le compte : " + error);
    }
  }

  @Patch('archives/:authId')
  @ApiOperation({ summary: 'Modifier un enseignant archivé' })
  @ApiResponse({ status: 200, description: "Profil enseignant (archivé) mis à jour." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async updateProfArchivees(
    @Param('authId') authId: string,
    @Body() updateData: UpdateProfDto
  ) {
    try {
      const result = await this.adminService.updateProfArchivees(authId, updateData);
      return   result ;
    } catch (error) {
      throw new BadRequestException("Échec de la mise à jour : " + error);
    }
  }

  @Patch(':authId')
  @ApiOperation({ summary: "Modifier les informations et le mot de passe d'un enseignant" })
  @ApiResponse({ status: 200, description: "Profil enseignant mis à jour." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async updateProf(
    @Param('authId') authId: string,
    @Body() updateData: UpdateProfDto
  ) {
    try {
      const result = await this.adminService.updateProfWithPassword(authId, updateData);
      return  result ;
    } catch (error) {
      throw new BadRequestException("Échec de la mise à jour : " + error);
    }
  }

  @Delete('archive/delete')
  @ApiOperation({ summary: "Supprimer un enseignant depuis l'archive" })
  @ApiResponse({ status: 200, description: "Suppression depuis l'archive réussie." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async deleteProFromArchive(@Body() archiveDto: ArchiveStudentDto) {
    return await this.prisma.archiveEnseignant.delete({
      where: { auth_id: archiveDto.authId },
    });
  }

  @Delete('delete')
  @ApiOperation({ summary: "Supprimer définitivement un enseignant actif" })
  @ApiResponse({ status: 200, description: "Enseignant supprimé avec succès." })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async deleteProf(@Body() archiveDto: ArchiveStudentDto) {
    return await this.prisma.professeur.delete({
      where: { auth_id: archiveDto.authId },
    });
  }
  }
  // ========== Scolarité ==========
  @UseGuards(SupabaseAdminGuard)
  @ApiBearerAuth()
  @Controller('admin/scolarite')
  export class AdminControllerScolarite {
    constructor(private readonly adminService: AdminService, private readonly prisma: PrismaService) {}

  @Get('liste')
  @ApiOperation({ summary: 'Afficher la liste des membres du service de scolarité' })
  @ApiResponse({ status: 200, description: 'Liste scolarité récupérée.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async getScolariteMembers() {
    try {
      const data = await this.adminService.getAllScolariteMembers();
      return { success: true, data };
    } catch (error) {
      throw new InternalServerErrorException("Impossible de charger les membres du service scolarité.");
    }
  }

  @Post('creerCompte')
  @ApiOperation({ summary: 'Créer un compte Service Scolarité avec validation cycle/niveau' })
  @ApiResponse({ status: 200, description: 'Compte scolarité créé.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async createScolariteAccount(@Body() data: CreateScolariteDto) {
    try {
      const result = await this.adminService.createScolarite(data);
      return { success: true, message: "Compte administratif créé pour l'ESI-SBA", data: result };
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  @Patch(':authId')
  @ApiOperation({ summary: 'Modifier un membre (avec ajustement automatique du niveau selon le cycle)' })
  @ApiResponse({ status: 200, description: 'Compte scolarité mis à jour.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async updateScolarite(@Param('authId') authId: string, @Body() data: UpdateScolariteDto) {
    try {
      const result = await this.adminService.updateScolarite(authId, data);
      return { success: true, message: "Compte mis à jour. Le niveau a été ajusté selon le cycle choisi.", data: result };
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  @Delete(':authId')
  @ApiOperation({ summary: 'Supprimer définitivement un compte scolarité' })
  @ApiResponse({ status: 200, description: 'Compte scolarité supprimé.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async deleteScolarite(@Param('authId') authId: string) {
    try {
      await this.adminService.deleteScolarite(authId);
      return { success: true, message: "Membre du service scolarité supprimé avec succès." };
    } catch (error) {
      throw new BadRequestException(error);
    }
  }
  }


  // ========== Emploi ==========
  @UseGuards(SupabaseAdminGuard)
  @ApiBearerAuth()
  @Controller('admin/Emploi')
  export class AdminControllerEmploi {
    constructor(private readonly adminService: AdminService, private readonly prisma: PrismaService) {}
  @Get('admin/affichage/:niveau')
  @ApiOperation({ summary: "Affichage emploi pour admin (regroupé par niveau)" })
  @ApiResponse({ status: 200, description: "Emploi récupéré avec succès." })
  @ApiResponse({ status: 401, description: "Non autorisé." })
async getForAdmin(@Param('niveau') niveau: string) {
  // L'admin de l'ESI-SBA voit tout le niveau d'un coup
  return await this.adminService.getEmploiRegroupe(niveau);
}



  @Get('examens/:niveau')
  @ApiOperation({ summary: "Récupérer les examens (EMD, Remplacement) d'un niveau" })
  @ApiResponse({ status: 200, description: "Examens récupérés avec succès." })
  @ApiResponse({ status: 401, description: "Non autorisé." })
  async getExamens(@Param('niveau') niveau: string) {
    // سيقوم بجلب كافة الامتحانات (EMD, Remplacement) للمستوى المحدد
    return await this.adminService.getExamensRegroupes(niveau);
  }

  @Get('examensRemplacement/:niveau')
  @ApiOperation({ summary: "Récupérer les examens de remplacement d'un niveau" })
  @ApiResponse({ status: 200, description: "Examens de remplacement récupérés avec succès." })
  @ApiResponse({ status: 401, description: "Non autorisé." })
  async getExamensRemplacement(@Param('niveau') niveau: string) {
    // سيقوم بجلب كافة الامتحانات (EMD, Remplacement) للمستوى المحدد
    return await this.adminService.getExamensRegroupesRemp(niveau);
  }
}
 
// ========== Exclusion ==========
  @UseGuards(SupabaseAdminGuard)
  @ApiBearerAuth()
  @Controller('admin/Exclusion')
  export class AdminControllerExclusion {
    constructor(private readonly adminService: AdminService, private readonly prisma: PrismaService) {}
  @Get('alerte-liste')
  @ApiOperation({ summary: 'Liste des étudiants ayant atteint le seuil d absences' })
  @ApiResponse({ status: 200, description: 'Liste d alerte récupérée.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async getAlerteListe() {
    // استدعاء الدالة التي قمنا ببرمجتها سابقاً
    return await this.adminService.getEtudiantsEnAlerteExclusion();
  }

@Post('configurer-seuil')
@ApiOperation({ summary: 'Mettre à jour le seuil d exclusion pour tous les modules' })
@ApiResponse({ status: 200, description: 'Seuil mis à jour avec succès.' })
@ApiResponse({ status: 401, description: 'Non autorisé.' })
async configureSeuil(
  @Body() config: ConfigurerSeuilDto // 🌟 قمنا باستخدام الكلاس الجديد هنا
) {
  return await this.adminService.updateGlobalExclusionConfig(
    config.seuil, 
    config.methode
  );
}
@Get('dossier/:authId/:matiereId')
@ApiOperation({ summary: "Récupérer le dossier d'exclusion d'un étudiant pour une matière" })
@ApiResponse({ status: 200, description: "Dossier d'exclusion récupéré." })
@ApiResponse({ status: 401, description: "Non autorisé." })
async getDossier(@Param('authId') authId: string, @Param('matiereId') stringMatiereId: string) {
  return await this.adminService.getDossierExclusionEtudiant(authId, parseInt(stringMatiereId));
}

@Post('prononcer-exclusion')
@ApiOperation({ summary: 'Marquer un étudiant comme exclu' })
@ApiResponse({ status: 200, description: 'Exclusion prononcée avec succès.' })
@ApiResponse({ status: 401, description: 'Non autorisé.' })
async postExclusion(
  @Body() body: ExclusionActionDto // تم التغيير هنا
) {
  return await this.adminService.prononcerExclusion(
    body.studentAuthId, 
    body.matiereId
  );
}

@Post('accorder-derogation')
@ApiOperation({ summary: 'Accorder une dérogation' })
@ApiResponse({ status: 200, description: 'Dérogation accordée.' })
@ApiResponse({ status: 401, description: 'Non autorisé.' })
async postDerogation(
  @Body() body: ExclusionActionDto // تم التغيير هنا أيضاً
) {
  return await this.adminService.accorderDerogation(
    body.studentAuthId, 
    body.matiereId
  );
}
@Get('parametres')
  @ApiOperation({ summary: 'Afficher les paramètres de seuil et de méthode de calcul' })
  @ApiResponse({ status: 200, description: 'Paramètres récupérés avec succès.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async getParametres() {
    return await this.adminService.afficherparametres();
  }

  
  @Get('exclusions/recherche')
async chercherUniquementDansExclusion(@Query('query') query: string) {
  // 1. جلب البيانات كاملة
  const resultatsGlobaux = await this.adminService.getEtudiantsEnAlerteExclusion();
  
  // 2. استدعاء دالة البحث التي أصبحت تُرجع الكائن كاملاً وبشكل نظيف
  const resultatFinal = await this.adminService.rechercherDansListeExclusion(
    resultatsGlobaux, 
    query
  );

  // 🌟 الحل: إرجاع النتيجة مباشرة دون إعادة تغليفها في كائن جديد
  return resultatFinal; 
}}


  // ========== Profil ==========
  @UseGuards(SupabaseAdminGuard)
  @ApiBearerAuth()
  @Controller('admin/profil')
  export class AdminControllerProfil {
    constructor(private readonly adminService: AdminService, private readonly prisma: PrismaService) {}
  @Get('profile')
  @ApiOperation({ summary: 'Récupérer les informations du profil de l admin' })
  @ApiResponse({ status: 200, description: 'Profil admin récupéré.' })
  @ApiResponse({ status: 401, description: 'Non autorisé.' })
  async getProfile(@Req() req) {
    const AdminAuthId = req.user.id;
    return await this.adminService.getAdminProfile(AdminAuthId);
}
  }
  // ========== Notification ==========
  @UseGuards(SupabaseAdminGuard)
  @ApiBearerAuth()
  @Controller('admin/notification')
  export class AdminControllerNotification {
    constructor(private readonly adminService: AdminService, private readonly prisma: PrismaService) {}
  @Get('')
@ApiOperation({ summary: 'Récupérer l historique des messages envoyés à l admin' })
@ApiResponse({ status: 200, description: 'Historique notifications récupéré.' })
@ApiResponse({ status: 401, description: 'Non autorisé.' })
async getNotifications() {
  return await this.adminService.getUnreadNotifications();
}

@Patch('mark-read/:id')
@ApiOperation({ summary: 'Changer le statut du message en lu' })
@ApiResponse({ status: 200, description: 'Notification marquée comme lue.' })
@ApiResponse({ status: 401, description: 'Non autorisé.' })
async updateStatus(@Param('id') id: string) {
  return await this.adminService.markAsRead(parseInt(id));
}

@Post('envoyer-notification-personnelle')
@ApiOperation({ summary: 'Envoyer une notification personnelle / réponse' })
@ApiResponse({ status: 200, description: 'Notification envoyée.' })
@ApiResponse({ status: 401, description: 'Non autorisé.' })
async sendPrivateReply(@Body() body: SendReplyDto,@Req() req) { // استخدام الـ DTO هنا
  console.log('Body reçu:', body );
  const  AdminAuthId = req.user.id;// سطر للتأكد في الـ Terminal
  return await this.adminService.respondAndNotify(
    body.targetAuthId,
    body.titre,
    body.message,
    AdminAuthId
  );
}


// admin.controller.ts


}

 // ========== Recherche ==========
  @UseGuards(SupabaseAdminGuard)
  @ApiBearerAuth()
  @Controller('admin/search')
  export class AdminControllerSearch {
    constructor(private readonly adminService: AdminService) {}
    @Get('etudiants')
@ApiOperation({ summary: 'Recherche des étudiants par nom/prénom' })
@ApiResponse({ status: 200, description: 'Étudiants trouvés.' })
@ApiResponse({ status: 404, description: 'Aucun étudiant trouvé.' })
async findEtudiants(@Query('q') q: string) {
  if (!q) return [];
  return await this.adminService.searchEtudiants(q);
}

@Get('etudiantsArchives')
@ApiOperation({ summary: 'Recherche des étudiants archives par nom/prénom' })
@ApiResponse({ status: 200, description: 'Étudiants archivés trouvés.' })
@ApiResponse({ status: 404, description: 'Aucun étudiant archivé trouvé.' })
async findEtudiantsArchives(@Query('q') q: string) {
  if (!q) return [];
  return await this.adminService.searchEtudiantsArchives(q);
}

@Get('enseignants')
@ApiOperation({ summary: 'Recherche des professeurs par nom/prénom' })
@ApiResponse({ status: 200, description: 'Professeurs trouvés.' })
@ApiResponse({ status: 404, description: 'Aucun professeur trouvé.' })
async findEnseignants(@Query('q') q: string) {
  if (!q) return [];
  return await this.adminService.searchEnseignants(q);
}

@Get('enseignantsArchives')
@ApiOperation({ summary: 'Recherche des professeurs archives par nom/prénom' })
@ApiResponse({ status: 200, description: 'Professeurs archivés trouvés.' })
@ApiResponse({ status: 404, description: 'Aucun professeur archivé trouvé.' })
async findEnseignantsArchives(@Query('q') q: string) {
  if (!q) return [];
  return await this.adminService.searchEnseignantsArchives(q);
}
  }


  @UseGuards(SupabaseAdminGuard)
  @ApiBearerAuth()
  @Controller('admin/import')
  export class AdminControllerImport {
    constructor(private readonly adminService: AdminService) {}
    @Post('salles')
    @UseInterceptors(FileInterceptor('file')) 
  @ApiConsumes('multipart/form-data')       
  @ApiBody({                                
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
  async importSalles(@UploadedFile() file: Express.Multer.File) {
    if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
      throw new BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
    }
    
    return await this.adminService.importSallesFromExcel(file);
  }
@Post('matieres')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data') // 🌟 إظهار زر رفع الملفات في Swagger
  @ApiBody({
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
  async importMatieres(@UploadedFile() file: Express.Multer.File) {
    if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
      throw new BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
    }
    return await this.adminService.importMatieresFromExcel(file);
  }

  @Post('emplois')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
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
  async importEmplois(@UploadedFile() file: Express.Multer.File) {
    if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
      throw new BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
    }
    return await this.adminService.importEmploisFromExcel(file);
  }

  // 1. مسار استيراد الامتحانات العادية (EMD)
  @Post('examens/emd')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  async importExamensEmd(@UploadedFile() file: Express.Multer.File) {
    if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
      throw new BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
    }
    return await this.adminService.importExamensFromExcel(file, 'EMD');
  }

  // 2. مسار استيراد امتحانات الـ Remplacement
  @Post('examens/remplacement')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  async importExamensRemplacement(@UploadedFile() file: Express.Multer.File) {
    if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
      throw new BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
    }
    return await this.adminService.importExamensFromExcel(file, 'Remplacement');
  }

  @Post('professeurs')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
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
  async importProfesseurs(@UploadedFile() file: Express.Multer.File) {
    if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
      throw new BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
    }
    return await this.adminService.importProfesseursFromExcel(file);
  }

  @Post('etudiants')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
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
  async importEtudiants(@UploadedFile() file: Express.Multer.File) {
    if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
      throw new BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
    }
    return await this.adminService.importEtudiantsFromExcel(file);
  }
}

