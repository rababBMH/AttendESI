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
exports.JustificatifController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const path_1 = require("path");
const swagger_1 = require("@nestjs/swagger");
const justificatif_service_1 = require("./justificatif.service");
const justificatif_dto_1 = require("./dto/justificatif.dto");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
let JustificatifController = class JustificatifController {
    justificatifService;
    constructor(justificatifService) {
        this.justificatifService = justificatifService;
    }
    async create(req, dto) {
        return this.justificatifService.create(req.user.studentId, dto);
    }
    uploadDocument(file) {
        return { document_url: `/uploads/justificatifs/${file.filename}` };
    }
    async findMine(req) {
        return this.justificatifService.findByStudent(req.user.studentId);
    }
    async update(req, id, dto) {
        return this.justificatifService.update(req.user.studentId, id, dto);
    }
    async remove(req, id) {
        return this.justificatifService.remove(req.user.studentId, id);
    }
    async findAll() {
        return this.justificatifService.findAll();
    }
    async updateStatut(id, dto) {
        return this.justificatifService.updateStatut(id, dto);
    }
};
exports.JustificatifController = JustificatifController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Soumettre un justificatif' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, justificatif_dto_1.CreateJustificatifDto]),
    __metadata("design:returntype", Promise)
], JustificatifController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('upload'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.diskStorage)({
            destination: './uploads/justificatifs',
            filename: (_req, file, cb) => {
                const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
                cb(null, unique + (0, path_1.extname)(file.originalname));
            },
        }),
        fileFilter: (_req, file, cb) => {
            /\.(pdf|jpg|jpeg|png)$/i.test(file.originalname)
                ? cb(null, true)
                : cb(new Error('Seuls PDF et images sont acceptés'), false);
        },
        limits: { fileSize: 5 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], JustificatifController.prototype, "uploadDocument", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, swagger_1.ApiOperation)({ summary: 'Mes justificatifs' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], JustificatifController.prototype, "findMine", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Modifier un justificatif en attente' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, justificatif_dto_1.UpdateJustificatifDto]),
    __metadata("design:returntype", Promise)
], JustificatifController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Annuler un justificatif en attente' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], JustificatifController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)('admin/all'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Lister tous les justificatifs' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], JustificatifController.prototype, "findAll", null);
__decorate([
    (0, common_1.Patch)('admin/:id/statut'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Accepter ou refuser un justificatif' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, justificatif_dto_1.UpdateStatutJustificatifDto]),
    __metadata("design:returntype", Promise)
], JustificatifController.prototype, "updateStatut", null);
exports.JustificatifController = JustificatifController = __decorate([
    (0, swagger_1.ApiTags)('Justificatifs'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, common_1.Controller)('justificatifs'),
    __metadata("design:paramtypes", [justificatif_service_1.JustificatifService])
], JustificatifController);
//# sourceMappingURL=justificatif.controller.js.map