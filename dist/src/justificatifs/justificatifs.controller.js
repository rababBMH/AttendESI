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
exports.JustificatifsController = void 0;
const common_1 = require("@nestjs/common");
const justificatifs_service_1 = require("./justificatifs.service");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
const service_supabase_guard_1 = require("../auth-service_de_scolarite/auth/service-supabase.guard");
let JustificatifsController = class JustificatifsController {
    supabaseService;
    supabaseServiceJ;
    justificatifsService;
    constructor(supabaseService, supabaseServiceJ, justificatifsService) {
        this.supabaseService = supabaseService;
        this.supabaseServiceJ = supabaseServiceJ;
        this.justificatifsService = justificatifsService;
    }
    async uploadJustificatif(file, body, req) {
        const authId = req.user.id || req.user.sub;
        const fileUrl = await this.supabaseServiceJ.uploadFile(file, 'AttendESIfiles');
        return this.justificatifsService.submitJustificatif(body, fileUrl, authId);
    }
    async update(id, dto, file, req) {
        const authId = req.user.id || req.user.sub;
        const fileUrl = await this.supabaseServiceJ.uploadFile(file, 'AttendESIfiles');
        return this.justificatifsService.updateJustificatif(+id, dto, authId, fileUrl);
    }
    async remove(id, req) {
        return this.justificatifsService.deleteJustificatif(+id, req.user.id);
    }
    async getMyJustificatifs(req) {
        return this.justificatifsService.findByStudent(req.user.id);
    }
    async getModulesBySituation(req) {
        return this.justificatifsService.getMatieresBySituation(req.user.id);
    }
    async getGraphiqueJustification(req, typeSeance) {
        return this.justificatifsService.getGraphiqueJustification(req.user.id, typeSeance);
    }
    async getAllJustificatifs(req, search, date) {
        return this.justificatifsService.getAllJustificatifs(req.user.id, search, date);
    }
    async valider(id, commentaire) {
        return this.justificatifsService.validerJustificatif(id, commentaire);
    }
    async refuser(id, commentaire) {
        return this.justificatifsService.refuserJustificatif(id, commentaire);
    }
    async getDetails(req, id) {
        return this.justificatifsService.getJustificatifDetails(req.user.id, id);
    }
};
exports.JustificatifsController = JustificatifsController;
__decorate([
    (0, common_1.Post)('upload'),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiOperation)({ summary: 'Soumettre un justificatif' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['file', 'matiereIds', 'dateAbsenceDebut', 'dateAbsenceFin', 'typeJustification', 'raison'],
            properties: {
                file: {
                    type: 'string',
                    format: 'binary'
                },
                matiereIds: {
                    type: 'array',
                    items: { type: 'integer' },
                    description: 'Envoi multiple d\'identifiants de matières',
                    example: [1, 2, 3]
                },
                dateAbsenceDebut: { type: 'string', format: 'date', example: '2026-03-08' },
                dateAbsenceFin: { type: 'string', format: 'date', example: '2026-03-08' },
                typeJustification: { type: 'string', example: 'Médical' },
                raison: { type: 'string', example: 'Grippe' },
            },
        },
    }),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], JustificatifsController.prototype, "uploadJustificatif", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiOperation)({ summary: 'Modifier un justificatif' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['file', 'matiereIds', 'dateAbsenceDebut', 'dateAbsenceFin', 'typeJustification', 'raison'],
            properties: {
                file: { type: 'string', format: 'binary', description: 'Nouveau fichier justificatif' },
                matiereIds: {
                    type: 'array',
                    items: { type: 'integer' },
                    example: [1, 2, 3]
                },
                dateAbsenceDebut: { type: 'string', format: 'date', example: '2026-03-08' },
                dateAbsenceFin: { type: 'string', format: 'date', example: '2026-03-09' },
                typeJustification: { type: 'string', example: 'Médical' },
                raison: { type: 'string', example: 'Grippe sévère' },
            },
        },
    }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFile)()),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], JustificatifsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Annuler/Supprimer un justificatif' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Justificatif supprimé avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], JustificatifsController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)('my-justificatifs'),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer la liste de mes justificatifs' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Liste des justificatifs récupérée avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], JustificatifsController.prototype, "getMyJustificatifs", null);
__decorate([
    (0, common_1.Get)('GetMatieres'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Afficher les modules selon le niveau et la spécialité' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Liste des modules récupérée avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], JustificatifsController.prototype, "getModulesBySituation", null);
__decorate([
    (0, common_1.Get)('scolarite/dashboard/graphique-justification'),
    (0, common_1.UseGuards)(service_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : graphique justification' }),
    (0, swagger_1.ApiQuery)({ name: 'typeSeance', required: false, description: 'EXAMEN | SEANCE_NORMALE' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('typeSeance')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], JustificatifsController.prototype, "getGraphiqueJustification", null);
__decorate([
    (0, common_1.Get)('scolarite/all'),
    (0, common_1.UseGuards)(service_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : liste justificatifs' }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'date', required: false }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('search')),
    __param(2, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], JustificatifsController.prototype, "getAllJustificatifs", null);
__decorate([
    (0, common_1.Patch)('scolarite/:id/valider'),
    (0, common_1.UseGuards)(service_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : valider justificatif' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('commentaire')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, String]),
    __metadata("design:returntype", Promise)
], JustificatifsController.prototype, "valider", null);
__decorate([
    (0, common_1.Patch)('scolarite/:id/refuser'),
    (0, common_1.UseGuards)(service_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : refuser justificatif' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('commentaire')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, String]),
    __metadata("design:returntype", Promise)
], JustificatifsController.prototype, "refuser", null);
__decorate([
    (0, common_1.Get)('scolarite/:id'),
    (0, common_1.UseGuards)(service_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : détails justificatif' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], JustificatifsController.prototype, "getDetails", null);
exports.JustificatifsController = JustificatifsController = __decorate([
    (0, swagger_1.ApiTags)('Justificatifs'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('justificatifs'),
    __metadata("design:paramtypes", [supabase_service_1.SupabaseService,
        justificatifs_service_1.SupabaseServiceJ,
        justificatifs_service_1.JustificatifsService])
], JustificatifsController);
//# sourceMappingURL=justificatifs.controller.js.map