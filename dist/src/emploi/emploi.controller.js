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
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmploiController.prototype, "getMySchedule", null);
exports.EmploiController = EmploiController = __decorate([
    (0, swagger_1.ApiTags)('Emploi du Temps'),
    (0, common_1.Controller)('emploi'),
    __metadata("design:paramtypes", [emploi_service_1.EmploiService])
], EmploiController);
//# sourceMappingURL=emploi.controller.js.map