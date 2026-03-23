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
const create_justificatif_dto_1 = require("./dto/create-justificatif.dto");
const update_justificatif_dto_1 = require("./dto/update-justificatif.dto");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
let JustificatifsController = class JustificatifsController {
    supabaseService;
    supabaseServiceJ;
    justificatifsService;
    constructor(supabaseService, supabaseServiceJ, justificatifsService) {
        this.supabaseService = supabaseService;
        this.supabaseServiceJ = supabaseServiceJ;
        this.justificatifsService = justificatifsService;
    }
    async uploadJustificatif(dto, file, req) {
        const authId = req.user.id || req.user.sub;
        const fileUrl = await this.supabaseServiceJ.uploadFile(file, 'AttendESIfiles');
        return this.justificatifsService.submitJustificatif(dto, fileUrl, authId);
    }
    async update(id, dto, file, req) {
        const fileUrl = await this.supabaseServiceJ.uploadFile(file, 'AttendESIfiles');
        return this.justificatifsService.updateJustificatif(+id, dto, req.user.id, fileUrl);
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
};
exports.JustificatifsController = JustificatifsController;
__decorate([
    (0, common_1.Post)('upload'),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiOperation)({ summary: 'Soumettre un justificatif d\'absence' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Justificatif soumis avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Requête invalide.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['file', 'matiereIds', 'dateAbsenceDebut', 'dateAbsenceFin', 'typeJustification', 'raison', 'status'],
            properties: {
                file: { type: 'string', format: 'binary' },
                matiereIds: {
                    type: 'array',
                    items: {
                        type: 'integer',
                    },
                    example: [1, 2, 3],
                    description: 'Liste des identifiants des matières'
                },
                dateAbsenceDebut: { type: 'string', format: 'date', example: '2026-03-08' },
                dateAbsenceFin: { type: 'string', format: 'date', example: '2026-03-08' },
                typeJustification: { type: 'string', example: 'Médical' },
                raison: { type: 'string', example: 'Grippe sévère' },
            },
        },
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.UploadedFile)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_justificatif_dto_1.CreateJustificatifDto, Object, Object]),
    __metadata("design:returntype", Promise)
], JustificatifsController.prototype, "uploadJustificatif", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiOperation)({ summary: 'Modifier un justificatif' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Justificatif modifié avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['file', 'matiereIds', 'dateAbsence', 'typeJustification', 'raison', 'status'],
            properties: {
                file: { type: 'string', format: 'binary' },
                matiereIds: {
                    type: 'array',
                    items: {
                        type: 'integer',
                    },
                    example: [1, 2, 3],
                    description: 'Liste des identifiants des matières'
                },
                dateAbsence: { type: 'string', format: 'date', example: '2026-03-08' },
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
    __metadata("design:paramtypes", [String, update_justificatif_dto_1.UpdateJustificatifDto, Object, Object]),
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
exports.JustificatifsController = JustificatifsController = __decorate([
    (0, swagger_1.ApiTags)('Justificatifs'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('justificatifs'),
    __metadata("design:paramtypes", [supabase_service_1.SupabaseService,
        justificatifs_service_1.SupabaseServiceJ,
        justificatifs_service_1.JustificatifsService])
], JustificatifsController);
//# sourceMappingURL=justificatifs.controller.js.map