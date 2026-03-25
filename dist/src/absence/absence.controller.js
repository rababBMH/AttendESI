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
exports.AbsenceController = void 0;
const common_1 = require("@nestjs/common");
const absence_service_1 = require("./absence.service");
const swagger_1 = require("@nestjs/swagger");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
const prof_supabase_guard_1 = require("../auth-prof/auth/prof-supabase.guard");
const service_supabase_guard_1 = require("../auth-service_de_scolarite/auth/service-supabase.guard");
let AbsenceController = class AbsenceController {
    absenceService;
    constructor(absenceService) {
        this.absenceService = absenceService;
    }
    async getAccueil(req) {
        return this.absenceService.getAccueil(req.user.id);
    }
    async getNiveaux(req) {
        const authId = req.user.id;
        return this.absenceService.getNiveaux(authId);
    }
    async getGroupes(niveau, specialite) {
        return this.absenceService.getGroupesByNiveau(niveau, specialite || null);
    }
    async getMatieres(niveau, specialite, groupe, req) {
        return this.absenceService.getMatieresByNiveauGroupAndProf(niveau, specialite, groupe, req.user.id);
    }
    async getEtudiants(niveau, specialite, groupe) {
        const groupeNumber = parseInt(groupe, 10);
        return this.absenceService.getEtudiantsAppel(niveau, specialite, groupeNumber);
    }
    async getListe(niveau, specialite, groupe, matiereId) {
        if (!niveau || !groupe || !matiereId) {
            throw new common_1.BadRequestException('Le niveau, le groupe et la matière sont obligatoires.');
        }
        const groupeNumber = parseInt(groupe, 10);
        const matiereIdNumber = parseInt(matiereId, 10);
        return this.absenceService.getEtudiantsAvecStatistiques(niveau, specialite, groupeNumber, matiereIdNumber);
    }
    async marquer(body) {
        const { matiereId, date, absentsAuthIds } = body;
        if (!matiereId || !date || !Array.isArray(absentsAuthIds)) {
            throw new common_1.BadRequestException("Données manquantes ou format invalide (matiereId, date, absentsAuthIds)");
        }
        try {
            const result = await this.absenceService.marquerAbsences(Number(matiereId), date, absentsAuthIds);
            return {
                message: "Opération réussie",
                count: result.count
            };
        }
        catch (error) {
            throw new common_1.InternalServerErrorException("Erreur de transaction : " + error.message);
        }
    }
    async modifier(id, dto) {
        return this.absenceService.modifierAbsence(id, dto);
    }
    async getAbsencesDashboard(req) {
        return this.absenceService.getAbsencesDashboard(req.user.id);
    }
    async getGraphiqueAbsences(req, niveau) {
        return this.absenceService.getGraphiqueAbsences(req.user.id, niveau);
    }
};
exports.AbsenceController = AbsenceController;
__decorate([
    (0, common_1.Get)('accueil'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer l\'accueil de l\'étudiant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Accueil récupéré avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Étudiant non trouvé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getAccueil", null);
__decorate([
    (0, common_1.Get)('niveaux'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : liste des niveaux' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getNiveaux", null);
__decorate([
    (0, common_1.Get)('groupes/:niveau'),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : groupes par niveau' }),
    __param(0, (0, common_1.Param)('niveau')),
    __param(1, (0, common_1.Query)('specialite')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getGroupes", null);
__decorate([
    (0, common_1.Get)('matieres/:groupe'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : matières par groupe' }),
    __param(0, (0, common_1.Query)('niveau')),
    __param(1, (0, common_1.Query)('specialite')),
    __param(2, (0, common_1.Query)('groupe')),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getMatieres", null);
__decorate([
    (0, common_1.Get)('etudiants/:groupe'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : liste étudiants par groupe' }),
    __param(0, (0, common_1.Query)('niveau')),
    __param(1, (0, common_1.Query)('specialite')),
    __param(2, (0, common_1.Query)('groupe')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getEtudiants", null);
__decorate([
    (0, common_1.Get)('liste/:groupe/:matiereId'),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : liste absences avec compteurs' }),
    __param(0, (0, common_1.Query)('niveau')),
    __param(1, (0, common_1.Query)('specialite')),
    __param(2, (0, common_1.Query)('groupe')),
    __param(3, (0, common_1.Query)('matiereId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getListe", null);
__decorate([
    (0, common_1.Post)('marquer'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : marquer les absences' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                matiereId: { type: 'number', example: 1 },
                date: { type: 'string', example: '2026-03-14' },
                absentsAuthIds: { type: 'array', items: { type: 'string' }, example: ['auth_1', 'auth_2'] }
            }
        }
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "marquer", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : modifier une absence' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "modifier", null);
__decorate([
    (0, common_1.Get)('scolarite/dashboard'),
    (0, common_1.UseGuards)(service_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : dashboard principal' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getAbsencesDashboard", null);
__decorate([
    (0, common_1.Get)('scolarite/dashboard/graphique-absences'),
    (0, common_1.UseGuards)(service_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : graphique absences par module' }),
    (0, swagger_1.ApiQuery)({ name: 'niveau', required: false, description: '1CS | 2CS | 3CS | 1CPI | 2CPI' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('niveau')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getGraphiqueAbsences", null);
exports.AbsenceController = AbsenceController = __decorate([
    (0, common_1.Controller)('absence'),
    __metadata("design:paramtypes", [absence_service_1.AbsenceService])
], AbsenceController);
//# sourceMappingURL=absence.controller.js.map