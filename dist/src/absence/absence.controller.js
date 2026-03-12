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
const create_absence_dto_1 = require("./dto/create-absence.dto");
const swagger_1 = require("@nestjs/swagger");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
const prof_supabase_guard_1 = require("../auth-prof/auth/prof-supabase.guard");
let AbsenceController = class AbsenceController {
    absenceService;
    constructor(absenceService) {
        this.absenceService = absenceService;
    }
    async getAccueil(req) {
        return this.absenceService.getAccueil(req.user.id);
    }
    async getNiveaux() {
        return this.absenceService.getNiveaux();
    }
    async getGroupes(niveau) {
        return this.absenceService.getGroupesByNiveau(niveau);
    }
    async getMatieres(groupe) {
        return this.absenceService.getMatieresByGroupe(groupe);
    }
    async getEtudiants(groupe) {
        return this.absenceService.getEtudiantsByGroupe(groupe);
    }
    async getListe(groupe, matiereId) {
        return this.absenceService.getListeAbsencesParGroupe(groupe, matiereId);
    }
    async marquer(body) {
        console.log('body reçu:', body);
        return this.absenceService.marquerAbsences(body.filtre, body.absences);
    }
    async modifier(id, dto) {
        return this.absenceService.modifierAbsence(id, dto);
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
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getNiveaux", null);
__decorate([
    (0, common_1.Get)('groupes/:niveau'),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : groupes par niveau' }),
    __param(0, (0, common_1.Param)('niveau')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getGroupes", null);
__decorate([
    (0, common_1.Get)('matieres/:groupe'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : matières par groupe' }),
    __param(0, (0, common_1.Param)('groupe', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getMatieres", null);
__decorate([
    (0, common_1.Get)('etudiants/:groupe'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : liste étudiants par groupe' }),
    __param(0, (0, common_1.Param)('groupe', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getEtudiants", null);
__decorate([
    (0, common_1.Get)('liste/:groupe/:matiereId'),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : liste absences avec compteurs' }),
    __param(0, (0, common_1.Param)('groupe', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Param)('matiereId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getListe", null);
__decorate([
    (0, common_1.Post)('marquer'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : marquer les absences' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_absence_dto_1.MarquerAbsencesBody]),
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
exports.AbsenceController = AbsenceController = __decorate([
    (0, common_1.Controller)('absence'),
    __metadata("design:paramtypes", [absence_service_1.AbsenceService])
], AbsenceController);
//# sourceMappingURL=absence.controller.js.map