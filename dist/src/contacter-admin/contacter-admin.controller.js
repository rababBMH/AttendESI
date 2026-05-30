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
exports.ContacterAdminController = void 0;
const common_1 = require("@nestjs/common");
const contacter_admin_service_1 = require("./contacter-admin.service");
const create_contacter_admin_dto_1 = require("./dto/create-contacter-admin.dto");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
const swagger_1 = require("@nestjs/swagger");
const prof_supabase_guard_1 = require("../auth-prof/auth/prof-supabase.guard");
let ContacterAdminController = class ContacterAdminController {
    contacterAdminService;
    constructor(contacterAdminService) {
        this.contacterAdminService = contacterAdminService;
    }
    async sendToAdmin(dto, req) {
        const authId = req.user.id;
        return this.contacterAdminService.createRequest(dto, authId);
    }
    async sendToProfAdmin(dto, req) {
        const authId = req.user.id;
        return this.contacterAdminService.createProfRequest(dto, authId);
    }
};
exports.ContacterAdminController = ContacterAdminController;
__decorate([
    (0, common_1.Post)('send'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Demande envoyée avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Interdit - Accès non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_contacter_admin_dto_1.CreateContacterAdminDto, Object]),
    __metadata("design:returntype", Promise)
], ContacterAdminController.prototype, "sendToAdmin", null);
__decorate([
    (0, common_1.Post)('sendProfToAdmin'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Demande envoyée avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Interdit - Accès non autorisé.' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_contacter_admin_dto_1.CreateContacterAdminDto, Object]),
    __metadata("design:returntype", Promise)
], ContacterAdminController.prototype, "sendToProfAdmin", null);
exports.ContacterAdminController = ContacterAdminController = __decorate([
    (0, common_1.Controller)('contacter-admin'),
    __metadata("design:paramtypes", [contacter_admin_service_1.ContacterAdminService])
], ContacterAdminController);
//# sourceMappingURL=contacter-admin.controller.js.map