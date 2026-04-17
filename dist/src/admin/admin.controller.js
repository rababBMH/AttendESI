"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminControllerScolarite = exports.AdminControllerEnseignants = exports.AdminControllerEtudiants = exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const admin_service_1 = require("./admin.service");
const create_admin_dto_1 = require("./dto/create-admin.dto");
const prisma_service_1 = require("../prisma.service");
const swagger_1 = require("@nestjs/swagger");
const admin_supabase_guard_1 = require("../auth-admin/auth/admin-supabase.guard");
let AdminController = class AdminController {
    adminService;
    prisma;
    constructor(adminService, prisma) {
        this.adminService = adminService;
        this.prisma = prisma;
    }
    async getDashboard() {
        return await this.adminService.getDashboardData();
    }
    async getNiveaux() {
        return await this.adminService.getAvailableNiveaux();
    }
    async getSpecialites() {
        return await this.adminService.getAvailableSpecialites();
    }
    async getChartData(niveau, specialite) {
        const spec = (specialite === 'null' || !specialite) ? null : specialite;
        return await this.adminService.getAbsencesByModules(niveau, spec);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer les statistiques du tableau de bord' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Statistiques récupérées avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('dashboard/filters/niveaux'),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer la liste des niveaux disponibles pour le filtre' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Niveaux récupérés avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getNiveaux", null);
__decorate([
    (0, common_1.Get)('dashboard/filters/specialites'),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer la liste des spécialités disponibles pour le filtre' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Spécialités récupérées avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getSpecialites", null);
__decorate([
    (0, common_1.Get)('dashboard/absences-chart'),
    (0, swagger_1.ApiOperation)({ summary: "Récupérer les données du graphique d'absences par module" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Données du graphique récupérées avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Query)('niveau')),
    __param(1, (0, common_1.Query)('specialite')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getChartData", null);
exports.AdminController = AdminController = __decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(admin_supabase_guard_1.SupabaseAdminGuard),
    (0, common_1.Controller)('admin/dashboard'),
    __metadata("design:paramtypes", [admin_service_1.AdminService, prisma_service_1.PrismaService])
], AdminController);
let AdminControllerEtudiants = class AdminControllerEtudiants {
    adminService;
    prisma;
    constructor(adminService, prisma) {
        this.adminService = adminService;
        this.prisma = prisma;
    }
    async getStudents() {
        return await this.adminService.getOrderedStudents();
    }
    async archiveStudent(archiveDto) {
        return await this.adminService.archiveStudent(archiveDto.authId);
    }
    async getArchives() {
        return await this.adminService.getArchivedList();
    }
    async restore(archiveDto) {
        return await this.adminService.restoreStudent(archiveDto.authId);
    }
    async deleteFromArchive(archiveDto) {
        return await this.prisma.archive.delete({
            where: { authId: archiveDto.authId },
        });
    }
    async deleteStudent(archiveDto) {
        return await this.prisma.etudiant.delete({
            where: { auth_id: archiveDto.authId },
        });
    }
    async updateEtudiant(authId, updateData) {
        try {
            const result = await this.adminService.updateEtudiantWithPassword(authId, updateData);
            return {
                success: true,
                message: "Profil étudiant mis à jour avec succès",
                data: result
            };
        }
        catch (error) {
            throw new common_1.BadRequestException("Échec de la mise à jour : " + error);
        }
    }
    async updateEtudiantArchivees(authId, updateData) {
        try {
            const result = await this.adminService.updateEtudiantArchivees(authId, updateData);
            return {
                success: true,
                message: "Profil étudiant (archivé) mis à jour avec succès",
                data: result
            };
        }
        catch (error) {
            throw new common_1.BadRequestException("Échec de la mise à jour : " + error);
        }
    }
    async create(createData) {
        try {
            const result = await this.adminService.createEtudiant(createData);
            return {
                success: true,
                message: "Compte étudiant créé avec succès a ESI-SBA",
                data: result
            };
        }
        catch (error) {
            throw new common_1.BadRequestException("Impossible de créer le compte : " + error);
        }
    }
};
exports.AdminControllerEtudiants = AdminControllerEtudiants;
__decorate([
    (0, common_1.Get)('liste'),
    (0, swagger_1.ApiOperation)({ summary: 'Lister les étudiants ordonnés' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Liste des étudiants récupérée.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminControllerEtudiants.prototype, "getStudents", null);
__decorate([
    (0, common_1.Post)('archive'),
    (0, swagger_1.ApiOperation)({ summary: 'Archiver un étudiant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Étudiant archivé avec succès." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.ArchiveStudentDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEtudiants.prototype, "archiveStudent", null);
__decorate([
    (0, common_1.Get)('archives'),
    (0, swagger_1.ApiOperation)({ summary: "Récupérer la liste des étudiants archivés" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Archives récupérées avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminControllerEtudiants.prototype, "getArchives", null);
__decorate([
    (0, common_1.Post)('restore'),
    (0, swagger_1.ApiOperation)({ summary: "Restaurer un étudiant depuis l'archive" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Étudiant restauré avec succès." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.ArchiveStudentDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEtudiants.prototype, "restore", null);
__decorate([
    (0, common_1.Delete)('archive/delete'),
    (0, swagger_1.ApiOperation)({ summary: "Supprimer un étudiant de l'archive" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Suppression depuis l'archive réussie." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.ArchiveStudentDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEtudiants.prototype, "deleteFromArchive", null);
__decorate([
    (0, common_1.Delete)('delete'),
    (0, swagger_1.ApiOperation)({ summary: "Supprimer définitivement un étudiant actif" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Étudiant supprimé avec succès." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.ArchiveStudentDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEtudiants.prototype, "deleteStudent", null);
__decorate([
    (0, common_1.Patch)(':authId'),
    (0, swagger_1.ApiOperation)({ summary: "Modifier les informations et le mot de passe d'un étudiant" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Profil étudiant mis à jour." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Param)('authId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_admin_dto_1.UpdateEtudiantDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEtudiants.prototype, "updateEtudiant", null);
__decorate([
    (0, common_1.Patch)('archives/:authId'),
    (0, swagger_1.ApiOperation)({ summary: "Modifier un étudiant archivé" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Profil étudiant (archivé) mis à jour." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Param)('authId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_admin_dto_1.UpdateEtudiantDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEtudiants.prototype, "updateEtudiantArchivees", null);
__decorate([
    (0, common_1.Post)('creerCompte'),
    (0, swagger_1.ApiOperation)({ summary: 'Créer un nouveau compte étudiant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Compte étudiant créé avec succès." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.CreateEtudiantDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEtudiants.prototype, "create", null);
exports.AdminControllerEtudiants = AdminControllerEtudiants = __decorate([
    (0, common_1.UseGuards)(admin_supabase_guard_1.SupabaseAdminGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/etudiants'),
    __metadata("design:paramtypes", [admin_service_1.AdminService, prisma_service_1.PrismaService])
], AdminControllerEtudiants);
let AdminControllerEnseignants = class AdminControllerEnseignants {
    adminService;
    prisma;
    constructor(adminService, prisma) {
        this.adminService = adminService;
        this.prisma = prisma;
    }
    async getEnseignants() {
        try {
            return await this.adminService.getAllEnseignantsWithModules();
        }
        catch (error) {
            console.error("Erreur lors de la récupération des enseignants:", error);
            throw new common_1.InternalServerErrorException("Une erreur est survenue lors du chargement de la liste des professeurs de l'ESI-SBA.");
        }
    }
    async getArchivesProf() {
        try {
            const data = await this.adminService.getEnseignantsArchivesWithModules();
            return { success: true, data };
        }
        catch (error) {
            throw new common_1.InternalServerErrorException(error);
        }
    }
    async archiveEnseignant(archiveDto) {
        try {
            await this.adminService.archiveEnseignant(archiveDto.authId);
            return { message: "L'enseignant a été archivé avec succès." };
        }
        catch (error) {
            throw new common_1.BadRequestException("Erreur lors de l'archivage : " + error);
        }
    }
    async restoreProf(archiveDto) {
        try {
            const result = await this.adminService.restoreEnseignant(archiveDto.authId);
            return { message: "L'enseignant a été restauré avec succès.", data: result };
        }
        catch (error) {
            throw new common_1.BadRequestException("Impossible de désarchiver l'enseignant : " + error);
        }
    }
    async createProf(createData) {
        try {
            const result = await this.adminService.createProf(createData);
            return {
                success: true,
                message: "Compte prof créé avec succès à ESI-SBA",
                data: result
            };
        }
        catch (error) {
            throw new common_1.BadRequestException("Impossible de créer le compte : " + error);
        }
    }
    async updateProfArchivees(authId, updateData) {
        try {
            const result = await this.adminService.updateProfArchivees(authId, updateData);
            return { success: true, message: "Profil Prof (archivé) mis à jour", data: result };
        }
        catch (error) {
            throw new common_1.BadRequestException("Échec de la mise à jour : " + error);
        }
    }
    async updateProf(authId, updateData) {
        try {
            const result = await this.adminService.updateProfWithPassword(authId, updateData);
            return { success: true, message: "Profil Prof mis à jour avec succès", data: result };
        }
        catch (error) {
            throw new common_1.BadRequestException("Échec de la mise à jour : " + error);
        }
    }
    async deleteProFromArchive(archiveDto) {
        return await this.prisma.archiveEnseignant.delete({
            where: { authId: archiveDto.authId },
        });
    }
    async deleteProf(archiveDto) {
        return await this.prisma.professeur.delete({
            where: { auth_id: archiveDto.authId },
        });
    }
};
exports.AdminControllerEnseignants = AdminControllerEnseignants;
__decorate([
    (0, common_1.Get)('liste'),
    (0, swagger_1.ApiOperation)({
        summary: 'Récupérer la liste des enseignants avec leurs modules',
        description: 'Récupère tous les enseignants et leurs matières.'
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Liste des enseignants récupérée.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminControllerEnseignants.prototype, "getEnseignants", null);
__decorate([
    (0, common_1.Get)('archives'),
    (0, swagger_1.ApiOperation)({ summary: "Afficher la liste des enseignants archivés avec leurs anciens modules" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Archives des enseignants récupérées.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminControllerEnseignants.prototype, "getArchivesProf", null);
__decorate([
    (0, common_1.Post)('archive'),
    (0, swagger_1.ApiOperation)({ summary: 'Archiver un enseignant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Enseignant archivé avec succès." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.ArchiveStudentDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEnseignants.prototype, "archiveEnseignant", null);
__decorate([
    (0, common_1.Post)('restore'),
    (0, swagger_1.ApiOperation)({ summary: 'Désarchiver un enseignant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Enseignant restauré avec succès." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.ArchiveStudentDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEnseignants.prototype, "restoreProf", null);
__decorate([
    (0, common_1.Post)('creerCompte'),
    (0, swagger_1.ApiOperation)({ summary: 'Créer un compte enseignant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Compte enseignant créé avec succès." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.CreateProfDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEnseignants.prototype, "createProf", null);
__decorate([
    (0, common_1.Patch)('archives/:authId'),
    (0, swagger_1.ApiOperation)({ summary: 'Modifier un enseignant archivé' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Profil enseignant (archivé) mis à jour." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Param)('authId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_admin_dto_1.UpdateProfDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEnseignants.prototype, "updateProfArchivees", null);
__decorate([
    (0, common_1.Patch)(':authId'),
    (0, swagger_1.ApiOperation)({ summary: "Modifier les informations et le mot de passe d'un enseignant" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Profil enseignant mis à jour." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Param)('authId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_admin_dto_1.UpdateProfDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEnseignants.prototype, "updateProf", null);
__decorate([
    (0, common_1.Delete)('archive/delete'),
    (0, swagger_1.ApiOperation)({ summary: "Supprimer un enseignant depuis l'archive" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Suppression depuis l'archive réussie." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.ArchiveStudentDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEnseignants.prototype, "deleteProFromArchive", null);
__decorate([
    (0, common_1.Delete)('delete'),
    (0, swagger_1.ApiOperation)({ summary: "Supprimer définitivement un enseignant actif" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Enseignant supprimé avec succès." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.ArchiveStudentDto]),
    __metadata("design:returntype", Promise)
], AdminControllerEnseignants.prototype, "deleteProf", null);
exports.AdminControllerEnseignants = AdminControllerEnseignants = __decorate([
    (0, common_1.UseGuards)(admin_supabase_guard_1.SupabaseAdminGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/enseignants'),
    __metadata("design:paramtypes", [admin_service_1.AdminService, prisma_service_1.PrismaService])
], AdminControllerEnseignants);
let AdminControllerScolarite = class AdminControllerScolarite {
    adminService;
    prisma;
    constructor(adminService, prisma) {
        this.adminService = adminService;
        this.prisma = prisma;
    }
    async getScolariteMembers() {
        try {
            const data = await this.adminService.getAllScolariteMembers();
            return { success: true, data };
        }
        catch (error) {
            throw new common_1.InternalServerErrorException("Impossible de charger les membres du service scolarité.");
        }
    }
    async createScolariteAccount(data) {
        try {
            const result = await this.adminService.createScolarite(data);
            return { success: true, message: "Compte administratif créé pour l'ESI-SBA", data: result };
        }
        catch (error) {
            throw new common_1.BadRequestException(error);
        }
    }
    async updateScolarite(authId, data) {
        try {
            const result = await this.adminService.updateScolarite(authId, data);
            return { success: true, message: "Compte mis à jour. Le niveau a été ajusté selon le cycle choisi.", data: result };
        }
        catch (error) {
            throw new common_1.BadRequestException(error);
        }
    }
    async deleteScolarite(authId) {
        try {
            await this.adminService.deleteScolarite(authId);
            return { success: true, message: "Membre du service scolarité supprimé avec succès." };
        }
        catch (error) {
            throw new common_1.BadRequestException(error);
        }
    }
};
exports.AdminControllerScolarite = AdminControllerScolarite;
__decorate([
    (0, common_1.Get)('liste'),
    (0, swagger_1.ApiOperation)({ summary: 'Afficher la liste des membres du service de scolarité' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Liste scolarité récupérée.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminControllerScolarite.prototype, "getScolariteMembers", null);
__decorate([
    (0, common_1.Post)('creerCompte'),
    (0, swagger_1.ApiOperation)({ summary: 'Créer un compte Service Scolarité avec validation cycle/niveau' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Compte scolarité créé.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.CreateScolariteDto]),
    __metadata("design:returntype", Promise)
], AdminControllerScolarite.prototype, "createScolariteAccount", null);
__decorate([
    (0, common_1.Patch)(':authId'),
    (0, swagger_1.ApiOperation)({ summary: 'Modifier un membre (avec ajustement automatique du niveau selon le cycle)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Compte scolarité mis à jour.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Param)('authId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_admin_dto_1.UpdateScolariteDto]),
    __metadata("design:returntype", Promise)
], AdminControllerScolarite.prototype, "updateScolarite", null);
__decorate([
    (0, common_1.Delete)(':authId'),
    (0, swagger_1.ApiOperation)({ summary: 'Supprimer définitivement un compte scolarité' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Compte scolarité supprimé.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Param)('authId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminControllerScolarite.prototype, "deleteScolarite", null);
exports.AdminControllerScolarite = AdminControllerScolarite = __decorate([
    (0, common_1.UseGuards)(admin_supabase_guard_1.SupabaseAdminGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/scolarite'),
    __metadata("design:paramtypes", [admin_service_1.AdminService, prisma_service_1.PrismaService])
], AdminControllerScolarite);
//# sourceMappingURL=admin.controller.js.map