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
exports.NotificationsController = void 0;
const common_1 = require("@nestjs/common");
const notifications_service_1 = require("./notifications.service");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
const swagger_1 = require("@nestjs/swagger");
const prof_supabase_guard_1 = require("../auth-prof/auth/prof-supabase.guard");
const scolarite_supabase_guard_1 = require("../auth-service_de_scolarite/auth/scolarite-supabase.guard");
let NotificationsController = class NotificationsController {
    notificationsService;
    constructor(notificationsService) {
        this.notificationsService = notificationsService;
    }
    async findAll(req) {
        return this.notificationsService.getHistory(req.user.id);
    }
    async findAllForProf(req) {
        return this.notificationsService.getProfessorNotifications(req.user.id);
    }
    async findAllForScolarite(req) {
        return this.notificationsService.getScolariteNotifications(req.user.id);
    }
};
exports.NotificationsController = NotificationsController;
__decorate([
    (0, common_1.Get)('my-inbox'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Historique de Notifications :' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('my-inboxProf'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Historique de Notifications :' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "findAllForProf", null);
__decorate([
    (0, common_1.Get)('my-inboxScolarite'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Historique de Notifications :' }),
    (0, swagger_1.ApiResponse)({ status: 401, description: 'Non autorisé.' }),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "findAllForScolarite", null);
exports.NotificationsController = NotificationsController = __decorate([
    (0, common_1.Controller)('notifications'),
    __metadata("design:paramtypes", [notifications_service_1.NotificationsService])
], NotificationsController);
//# sourceMappingURL=notifications.controller.js.map