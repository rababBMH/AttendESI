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
exports.AdminControllerImport = exports.AdminControllerSearch = exports.AdminControllerNotification = exports.AdminControllerProfil = exports.AdminControllerExclusion = exports.AdminControllerEmploi = exports.AdminControllerScolarite = exports.AdminControllerEnseignants = exports.AdminControllerEtudiants = exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const admin_service_1 = require("./admin.service");
const create_admin_dto_1 = require("./dto/create-admin.dto");
const prisma_service_1 = require("../prisma.service");
const swagger_1 = require("@nestjs/swagger");
const admin_supabase_guard_1 = require("../auth-admin/auth/admin-supabase.guard");
const platform_express_1 = require("@nestjs/platform-express");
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
            return result;
        }
        catch (error) {
            throw new common_1.BadRequestException("Échec de la mise à jour : " + error);
        }
    }
    async updateProf(authId, updateData) {
        try {
            const result = await this.adminService.updateProfWithPassword(authId, updateData);
            return result;
        }
        catch (error) {
            throw new common_1.BadRequestException("Échec de la mise à jour : " + error);
        }
    }
    async deleteProFromArchive(archiveDto) {
        return await this.prisma.archiveEnseignant.delete({
            where: { auth_id: archiveDto.authId },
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
let AdminControllerEmploi = class AdminControllerEmploi {
    adminService;
    prisma;
    constructor(adminService, prisma) {
        this.adminService = adminService;
        this.prisma = prisma;
    }
    async getForAdmin(niveau) {
        return await this.adminService.getEmploiRegroupe(niveau);
    }
    async getExamens(niveau) {
        return await this.adminService.getExamensRegroupes(niveau);
    }
    async getExamensRemplacement(niveau) {
        return await this.adminService.getExamensRegroupesRemp(niveau);
    }
};
exports.AdminControllerEmploi = AdminControllerEmploi;
__decorate([
    (0, common_1.Get)('admin/affichage/:niveau'),
    (0, swagger_1.ApiOperation)({ summary: "Affichage emploi pour admin (regroupé par niveau)" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Emploi récupéré avec succès." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: "Non autorisé." }),
    __param(0, (0, common_1.Param)('niveau')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminControllerEmploi.prototype, "getForAdmin", null);
__decorate([
    (0, common_1.Get)('examens/:niveau'),
    (0, swagger_1.ApiOperation)({ summary: "Récupérer les examens (EMD, Remplacement) d'un niveau" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Examens récupérés avec succès." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: "Non autorisé." }),
    __param(0, (0, common_1.Param)('niveau')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminControllerEmploi.prototype, "getExamens", null);
__decorate([
    (0, common_1.Get)('examensRemplacement/:niveau'),
    (0, swagger_1.ApiOperation)({ summary: "Récupérer les examens de remplacement d'un niveau" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Examens de remplacement récupérés avec succès." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: "Non autorisé." }),
    __param(0, (0, common_1.Param)('niveau')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminControllerEmploi.prototype, "getExamensRemplacement", null);
exports.AdminControllerEmploi = AdminControllerEmploi = __decorate([
    (0, common_1.UseGuards)(admin_supabase_guard_1.SupabaseAdminGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/Emploi'),
    __metadata("design:paramtypes", [admin_service_1.AdminService, prisma_service_1.PrismaService])
], AdminControllerEmploi);
let AdminControllerExclusion = class AdminControllerExclusion {
    adminService;
    prisma;
    constructor(adminService, prisma) {
        this.adminService = adminService;
        this.prisma = prisma;
    }
    async getAlerteListe() {
        return await this.adminService.getEtudiantsEnAlerteExclusion();
    }
    async configureSeuil(config) {
        return await this.adminService.updateGlobalExclusionConfig(config.seuil, config.methode);
    }
    async getDossier(authId, stringMatiereId) {
        return await this.adminService.getDossierExclusionEtudiant(authId, parseInt(stringMatiereId));
    }
    async postExclusion(body) {
        return await this.adminService.prononcerExclusion(body.studentAuthId, body.matiereId);
    }
    async postDerogation(body) {
        return await this.adminService.accorderDerogation(body.studentAuthId, body.matiereId);
    }
    async getParametres() {
        return await this.adminService.afficherparametres();
    }
    async chercherUniquementDansExclusion(query) {
        const resultatsGlobaux = await this.adminService.getEtudiantsEnAlerteExclusion();
        const resultatFinal = await this.adminService.rechercherDansListeExclusion(resultatsGlobaux, query);
        return resultatFinal;
    }
};
exports.AdminControllerExclusion = AdminControllerExclusion;
__decorate([
    (0, common_1.Get)('alerte-liste'),
    (0, swagger_1.ApiOperation)({ summary: 'Liste des étudiants ayant atteint le seuil d absences' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Liste d alerte récupérée.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminControllerExclusion.prototype, "getAlerteListe", null);
__decorate([
    (0, common_1.Post)('configurer-seuil'),
    (0, swagger_1.ApiOperation)({ summary: 'Mettre à jour le seuil d exclusion pour tous les modules' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Seuil mis à jour avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.ConfigurerSeuilDto]),
    __metadata("design:returntype", Promise)
], AdminControllerExclusion.prototype, "configureSeuil", null);
__decorate([
    (0, common_1.Get)('dossier/:authId/:matiereId'),
    (0, swagger_1.ApiOperation)({ summary: "Récupérer le dossier d'exclusion d'un étudiant pour une matière" }),
    (0, swagger_1.ApiResponse)({ status: 200, description: "Dossier d'exclusion récupéré." }),
    (0, swagger_1.ApiResponse)({ status: 401, description: "Non autorisé." }),
    __param(0, (0, common_1.Param)('authId')),
    __param(1, (0, common_1.Param)('matiereId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AdminControllerExclusion.prototype, "getDossier", null);
__decorate([
    (0, common_1.Post)('prononcer-exclusion'),
    (0, swagger_1.ApiOperation)({ summary: 'Marquer un étudiant comme exclu' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Exclusion prononcée avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.ExclusionActionDto]),
    __metadata("design:returntype", Promise)
], AdminControllerExclusion.prototype, "postExclusion", null);
__decorate([
    (0, common_1.Post)('accorder-derogation'),
    (0, swagger_1.ApiOperation)({ summary: 'Accorder une dérogation' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Dérogation accordée.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.ExclusionActionDto]),
    __metadata("design:returntype", Promise)
], AdminControllerExclusion.prototype, "postDerogation", null);
__decorate([
    (0, common_1.Get)('parametres'),
    (0, swagger_1.ApiOperation)({ summary: 'Afficher les paramètres de seuil et de méthode de calcul' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Paramètres récupérés avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminControllerExclusion.prototype, "getParametres", null);
__decorate([
    (0, common_1.Get)('exclusions/recherche'),
    __param(0, (0, common_1.Query)('query')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminControllerExclusion.prototype, "chercherUniquementDansExclusion", null);
exports.AdminControllerExclusion = AdminControllerExclusion = __decorate([
    (0, common_1.UseGuards)(admin_supabase_guard_1.SupabaseAdminGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/Exclusion'),
    __metadata("design:paramtypes", [admin_service_1.AdminService, prisma_service_1.PrismaService])
], AdminControllerExclusion);
let AdminControllerProfil = class AdminControllerProfil {
    adminService;
    prisma;
    constructor(adminService, prisma) {
        this.adminService = adminService;
        this.prisma = prisma;
    }
    async getProfile(req) {
        const AdminAuthId = req.user.id;
        return await this.adminService.getAdminProfile(AdminAuthId);
    }
};
exports.AdminControllerProfil = AdminControllerProfil;
__decorate([
    (0, common_1.Get)('profile'),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer les informations du profil de l admin' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Profil admin récupéré.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminControllerProfil.prototype, "getProfile", null);
exports.AdminControllerProfil = AdminControllerProfil = __decorate([
    (0, common_1.UseGuards)(admin_supabase_guard_1.SupabaseAdminGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/profil'),
    __metadata("design:paramtypes", [admin_service_1.AdminService, prisma_service_1.PrismaService])
], AdminControllerProfil);
let AdminControllerNotification = class AdminControllerNotification {
    adminService;
    prisma;
    constructor(adminService, prisma) {
        this.adminService = adminService;
        this.prisma = prisma;
    }
    async getNotifications() {
        return await this.adminService.getUnreadNotifications();
    }
    async updateStatus(id) {
        return await this.adminService.markAsRead(parseInt(id));
    }
    async sendPrivateReply(body, req) {
        console.log('Body reçu:', body);
        const AdminAuthId = req.user.id;
        return await this.adminService.respondAndNotify(body.targetAuthId, body.titre, body.message, AdminAuthId);
    }
};
exports.AdminControllerNotification = AdminControllerNotification;
__decorate([
    (0, common_1.Get)(''),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer l historique des messages envoyés à l admin' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Historique notifications récupéré.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminControllerNotification.prototype, "getNotifications", null);
__decorate([
    (0, common_1.Patch)('mark-read/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Changer le statut du message en lu' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Notification marquée comme lue.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminControllerNotification.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Post)('envoyer-notification-personnelle'),
    (0, swagger_1.ApiOperation)({ summary: 'Envoyer une notification personnelle / réponse' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Notification envoyée.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_admin_dto_1.SendReplyDto, Object]),
    __metadata("design:returntype", Promise)
], AdminControllerNotification.prototype, "sendPrivateReply", null);
exports.AdminControllerNotification = AdminControllerNotification = __decorate([
    (0, common_1.UseGuards)(admin_supabase_guard_1.SupabaseAdminGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/notification'),
    __metadata("design:paramtypes", [admin_service_1.AdminService, prisma_service_1.PrismaService])
], AdminControllerNotification);
let AdminControllerSearch = class AdminControllerSearch {
    adminService;
    constructor(adminService) {
        this.adminService = adminService;
    }
    async findEtudiants(q) {
        if (!q)
            return [];
        return await this.adminService.searchEtudiants(q);
    }
    async findEtudiantsArchives(q) {
        if (!q)
            return [];
        return await this.adminService.searchEtudiantsArchives(q);
    }
    async findEnseignants(q) {
        if (!q)
            return [];
        return await this.adminService.searchEnseignants(q);
    }
    async findEnseignantsArchives(q) {
        if (!q)
            return [];
        return await this.adminService.searchEnseignantsArchives(q);
    }
};
exports.AdminControllerSearch = AdminControllerSearch;
__decorate([
    (0, common_1.Get)('etudiants'),
    (0, swagger_1.ApiOperation)({ summary: 'Recherche des étudiants par nom/prénom' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Étudiants trouvés.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Aucun étudiant trouvé.' }),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminControllerSearch.prototype, "findEtudiants", null);
__decorate([
    (0, common_1.Get)('etudiantsArchives'),
    (0, swagger_1.ApiOperation)({ summary: 'Recherche des étudiants archives par nom/prénom' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Étudiants archivés trouvés.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Aucun étudiant archivé trouvé.' }),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminControllerSearch.prototype, "findEtudiantsArchives", null);
__decorate([
    (0, common_1.Get)('enseignants'),
    (0, swagger_1.ApiOperation)({ summary: 'Recherche des professeurs par nom/prénom' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Professeurs trouvés.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Aucun professeur trouvé.' }),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminControllerSearch.prototype, "findEnseignants", null);
__decorate([
    (0, common_1.Get)('enseignantsArchives'),
    (0, swagger_1.ApiOperation)({ summary: 'Recherche des professeurs archives par nom/prénom' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Professeurs archivés trouvés.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Aucun professeur archivé trouvé.' }),
    __param(0, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminControllerSearch.prototype, "findEnseignantsArchives", null);
exports.AdminControllerSearch = AdminControllerSearch = __decorate([
    (0, common_1.UseGuards)(admin_supabase_guard_1.SupabaseAdminGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/search'),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminControllerSearch);
let AdminControllerImport = class AdminControllerImport {
    adminService;
    constructor(adminService) {
        this.adminService = adminService;
    }
    async importSalles(file) {
        if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
            throw new common_1.BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
        }
        return await this.adminService.importSallesFromExcel(file);
    }
    async importMatieres(file) {
        if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
            throw new common_1.BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
        }
        return await this.adminService.importMatieresFromExcel(file);
    }
    async importEmplois(file) {
        if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
            throw new common_1.BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
        }
        return await this.adminService.importEmploisFromExcel(file);
    }
    async importExamensEmd(file) {
        if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
            throw new common_1.BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
        }
        return await this.adminService.importExamensFromExcel(file, 'EMD');
    }
    async importExamensRemplacement(file) {
        if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
            throw new common_1.BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
        }
        return await this.adminService.importExamensFromExcel(file, 'Remplacement');
    }
    async importProfesseurs(file) {
        if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
            throw new common_1.BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
        }
        return await this.adminService.importProfesseursFromExcel(file);
    }
    async importEtudiants(file) {
        if (!file || !file.originalname.match(/\.(xlsx|xls)$/)) {
            throw new common_1.BadRequestException("Seuls les fichiers Excel (.xlsx, .xls) sont autorisés.");
        }
        return await this.adminService.importEtudiantsFromExcel(file);
    }
};
exports.AdminControllerImport = AdminControllerImport;
__decorate([
    (0, common_1.Post)('salles'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    }),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminControllerImport.prototype, "importSalles", null);
__decorate([
    (0, common_1.Post)('matieres'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    }),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminControllerImport.prototype, "importMatieres", null);
__decorate([
    (0, common_1.Post)('emplois'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    }),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminControllerImport.prototype, "importEmplois", null);
__decorate([
    (0, common_1.Post)('examens/emd'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: { file: { type: 'string', format: 'binary' } },
        },
    }),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminControllerImport.prototype, "importExamensEmd", null);
__decorate([
    (0, common_1.Post)('examens/remplacement'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: { file: { type: 'string', format: 'binary' } },
        },
    }),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminControllerImport.prototype, "importExamensRemplacement", null);
__decorate([
    (0, common_1.Post)('professeurs'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    }),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminControllerImport.prototype, "importProfesseurs", null);
__decorate([
    (0, common_1.Post)('etudiants'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    }),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminControllerImport.prototype, "importEtudiants", null);
exports.AdminControllerImport = AdminControllerImport = __decorate([
    (0, common_1.UseGuards)(admin_supabase_guard_1.SupabaseAdminGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('admin/import'),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminControllerImport);
//# sourceMappingURL=admin.controller.js.map