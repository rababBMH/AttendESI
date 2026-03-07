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
exports.AuthProfController = void 0;
const common_1 = require("@nestjs/common");
const auth_prof_service_1 = require("./auth-prof.service");
const create_auth_prof_dto_1 = require("./dto/create-auth-prof.dto");
const swagger_1 = require("@nestjs/swagger");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
const create_auth_dto_1 = require("../auth-student/dto/create-auth.dto");
let AuthProfController = class AuthProfController {
    authProfService;
    constructor(authProfService) {
        this.authProfService = authProfService;
    }
    findAll(AuthCredentialsDto) {
        return this.authProfService.loginProf(AuthCredentialsDto);
    }
    async refresh(refreshTokenDto) {
        return await this.authProfService.refreshToken(refreshTokenDto.refresh_token);
    }
    async logOut() {
        return this.authProfService.logoutProf();
    }
    async sync() {
        return await this.authProfService.syncProfToAuth();
    }
    sendOtp(sendOtpDto) {
        return this.authProfService.sendOtp(sendOtpDto);
    }
    async verifyOtp(verifyOtpDto) {
        return await this.authProfService.verifyResetOtp(verifyOtpDto);
    }
    async updatePassword(req, body) {
        const userEmail = req.user.email;
        console.log(userEmail);
        return this.authProfService.updatePassword(userEmail, body.currentPassword, body.newPassword);
    }
    async resetPassword(resetPasswordDto) {
        return await this.authProfService.resetPassword(resetPasswordDto);
    }
};
exports.AuthProfController = AuthProfController;
__decorate([
    (0, common_1.Post)('logIn'),
    (0, swagger_1.ApiOperation)({ summary: 'Connexion réussie et réception du jeton JWT' }),
    (0, swagger_1.ApiBody)({ type: create_auth_prof_dto_1.CreateAuthProfDto }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Connexion réussie, retourne le JWT' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Identifiants invalides' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_auth_prof_dto_1.CreateAuthProfDto]),
    __metadata("design:returntype", void 0)
], AuthProfController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)('refresh'),
    (0, swagger_1.ApiOperation)({ summary: 'Rafraîchir le jeton d\'accès' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_auth_dto_1.RefreshTokenDto]),
    __metadata("design:returntype", Promise)
], AuthProfController.prototype, "refresh", null);
__decorate([
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Post)('logOut'),
    (0, swagger_1.ApiOperation)({ summary: 'Déconnexion de l\'utilisateur actuel' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Déconnexion réussie' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé - jeton invalide' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AuthProfController.prototype, "logOut", null);
__decorate([
    (0, common_1.Post)('sync-professors'),
    (0, swagger_1.ApiOperation)({ summary: 'Sync all professors from DB to Supabase Auth' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AuthProfController.prototype, "sync", null);
__decorate([
    (0, common_1.Post)('send-otp'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_auth_dto_1.SendOtpDto]),
    __metadata("design:returntype", void 0)
], AuthProfController.prototype, "sendOtp", null);
__decorate([
    (0, common_1.Post)('verify-reset-otp'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_auth_dto_1.VerifyOtpDto]),
    __metadata("design:returntype", Promise)
], AuthProfController.prototype, "verifyOtp", null);
__decorate([
    (0, common_1.Post)('update-password'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Mettre à jour le mot de passe de l\'utilisateur' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Mot de passe mis à jour avec succès' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé - jeton invalide' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_auth_prof_dto_1.UpdatePasswordDto]),
    __metadata("design:returntype", Promise)
], AuthProfController.prototype, "updatePassword", null);
__decorate([
    (0, common_1.Post)('reset-password'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_auth_prof_dto_1.ResetPasswordDto]),
    __metadata("design:returntype", Promise)
], AuthProfController.prototype, "resetPassword", null);
exports.AuthProfController = AuthProfController = __decorate([
    (0, common_1.Controller)('auth-prof'),
    __metadata("design:paramtypes", [auth_prof_service_1.EnseignantService])
], AuthProfController);
//# sourceMappingURL=auth-prof.controller.js.map