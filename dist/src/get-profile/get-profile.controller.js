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
exports.GetProfileController = void 0;
const common_1 = require("@nestjs/common");
const get_profile_service_1 = require("./get-profile.service");
const swagger_1 = require("@nestjs/swagger");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
const service_supabase_guard_1 = require("../auth-service_de_scolarite/auth/service-supabase.guard");
let GetProfileController = class GetProfileController {
    getProfileService;
    constructor(getProfileService) {
        this.getProfileService = getProfileService;
    }
    async getMyProfile(req) {
        const authId = req.user.id;
        return this.getProfileService.getStudentProfile(authId);
    }
    async getProfProfile(req) {
        const authId = req.user.id;
        return this.getProfileService.getProfProfile(authId);
    }
    async getScolariteProfile(req) {
        return this.getProfileService.getScolariteProfile(req.user.id);
    async handleGetProfStats(req) {
        const profAuthId = req.user.id;
        return await this.getProfileService.getStatsDashboardProf(profAuthId);
    }
};
exports.GetProfileController = GetProfileController;
__decorate([
    (0, common_1.Get)('profile'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Profil récupéré avec succès' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé - jeton invalide' }),
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir mon profil personnel via le jeton' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GetProfileController.prototype, "getMyProfile", null);
__decorate([
    (0, common_1.Get)('profileProf'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Profil récupéré avec succès' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé - jeton invalide' }),
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir le profil du professeur via le jeton' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GetProfileController.prototype, "getProfProfile", null);
__decorate([
    (0, common_1.Get)('scolarite'),
    (0, common_1.UseGuards)(service_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : profil' }),

    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, common_1.Get)('dashboard/prof-stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer les statistiques d\'absence par matière et groupe pour le professeur' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GetProfileController.prototype, "getScolariteProfile", null);
], GetProfileController.prototype, "handleGetProfStats", null);
exports.GetProfileController = GetProfileController = __decorate([
    (0, common_1.Controller)('get-profile'),
    __metadata("design:paramtypes", [get_profile_service_1.GetProfileService])
], GetProfileController);
//# sourceMappingURL=get-profile.controller.js.map