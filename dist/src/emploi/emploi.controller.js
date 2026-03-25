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
const platform_express_1 = require("@nestjs/platform-express");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
const service_supabase_guard_1 = require("../auth-service_de_scolarite/auth/service-supabase.guard");
let EmploiController = class EmploiController {
    emploiService;
    constructor(emploiService) {
        this.emploiService = emploiService;
    }
    async uploadFile(file) {
        return await this.emploiService.importFromExcel(file);
    }
    async getMySchedule(req) {
        const studentId = req.user.id;
        return await this.emploiService.getStudentSchedule(studentId);
    }
    async uploadExams(file) {
        return await this.emploiService.importExamsFromExcel(file);
    }
    async getMyExams(req) {
        return await this.emploiService.getStudentExams(req.user.id);
    }
    async uploadExamsRemplacement(file) {
        return await this.emploiService.importExamsFromExcel(file);
    }
    async getMyExamsRemplacement(req) {
        return await this.emploiService.getStudentExamsRemplacement(req.user.id);
    }
    async getProfessorSchedule(req) {
        return this.emploiService.getProfessorSchedule(req.user.id);
    }
    async getAllPlanning(req) {
        return this.emploiService.getAllPlanning(req.user.id);
    }
    async getPlanning(req, niveau, type = 'emploi_du_temps') {
        return this.emploiService.getPlanningByNiveau(req.user.id, niveau, type);
    }
};
exports.EmploiController = EmploiController;
__decorate([
    (0, common_1.Post)('upload-excel'),
    (0, swagger_1.ApiOperation)({ summary: 'Importer le planning via Excel' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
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
    }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "uploadFile", null);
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
    (0, common_1.Post)('upload-excel-exams'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Importer le calendrier des examens via Excel' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Calendrier des examens importé avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Erreur lors de l\'importation du calendrier des examens.' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: { file: { type: 'string', format: 'binary' } },
        },
    }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "uploadExams", null);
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
    (0, common_1.Post)('upload-excel-examsRemplacement'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Importer le calendrier des examens via Excel' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: { file: { type: 'string', format: 'binary' } },
        },
    }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "uploadExamsRemplacement", null);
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
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer l\'emploi du temps de l\'enseignant connecté' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Emploi du temps récupéré avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Enseignant non trouvé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "getProfessorSchedule", null);
__decorate([
    (0, common_1.Get)('scolarite/planning/all'),
    (0, common_1.UseGuards)(service_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : tout le planning de son cycle' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "getAllPlanning", null);
__decorate([
    (0, common_1.Get)('scolarite/planning'),
    (0, common_1.UseGuards)(service_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : planning par niveau' }),
    (0, swagger_1.ApiQuery)({ name: 'niveau', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'type', required: false, enum: ['emploi_du_temps', 'examen'] }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('niveau')),
    __param(2, (0, common_1.Query)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "getPlanning", null);
exports.EmploiController = EmploiController = __decorate([
    (0, swagger_1.ApiTags)('Emploi du Temps'),
    (0, common_1.Controller)('emploi'),
    __metadata("design:paramtypes", [emploi_service_1.EmploiService])
], EmploiController);
//# sourceMappingURL=emploi.controller.js.map