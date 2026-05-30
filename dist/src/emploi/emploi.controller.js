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
exports.EmploiController = void 0;
const common_1 = require("@nestjs/common");
const emploi_service_1 = require("./emploi.service");
const swagger_1 = require("@nestjs/swagger");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
const prof_supabase_guard_1 = require("../auth-prof/auth/prof-supabase.guard");
let EmploiController = class EmploiController {
    emploiService;
    constructor(emploiService) {
        this.emploiService = emploiService;
    }
    async getMySchedule(req) {
        const studentId = req.user.id;
        return await this.emploiService.getStudentSchedule(studentId);
    }
    async getMyExams(req) {
        return await this.emploiService.getStudentExams(req.user.id);
    }
    async getMyExamsRemplacement(req) {
        return await this.emploiService.getStudentExamsRemplacement(req.user.id);
    }
    async getProfessorSchedule(req) {
        return this.emploiService.getProfessorSchedule(req.user.id);
    }
    async getProfessorExams(req) {
        return await this.emploiService.getProfessorExams(req.user.id);
    }
    async getProfessorRemplacements(req) {
        return await this.emploiService.getProfessorRemplacements(req.user.id);
    }
};
exports.EmploiController = EmploiController;
__decorate([
    (0, common_1.Get)('my-schedule'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer l\'emploi du temps de l\'étudiant connecté' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Emploi du temps récupéré avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Étudiant non trouvé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "getMySchedule", null);
__decorate([
    (0, common_1.Get)('my-exams'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer les examens de l\'étudiant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Liste des examens récupérée avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Étudiant non trouvé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "getMyExams", null);
__decorate([
    (0, common_1.Get)('my-exams-remplacement'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer les examens de remplacement de l\'étudiant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Liste des examens de remplacement récupérée avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Étudiant non trouvé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "getMyExamsRemplacement", null);
__decorate([
    (0, common_1.Get)('enseignant/mon-emploi'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer l\'emploi du temps de l\'enseignant connecté' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Emploi du temps récupéré avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Enseignant non trouvé.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "getProfessorSchedule", null);
__decorate([
    (0, common_1.Get)('enseignant/mes-examens'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer les examens (Responsable/Surveillant) de l\'enseignant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Liste des examens récupérée avec les noms des collègues.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Enseignant non trouvé.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "getProfessorExams", null);
__decorate([
    (0, common_1.Get)('enseignant/mes-examensRemplacement'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer les remplacements (Responsable/Surveillant) de l\'enseignant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Liste des remplacements récupérée avec les noms des collègues.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Enseignant non trouvé.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "getProfessorRemplacements", null);
exports.EmploiController = EmploiController = __decorate([
    (0, swagger_1.ApiTags)('Emploi du Temps'),
    (0, common_1.Controller)('emploi'),
    __metadata("design:paramtypes", [emploi_service_1.EmploiService])
], EmploiController);
//# sourceMappingURL=emploi.controller.js.map