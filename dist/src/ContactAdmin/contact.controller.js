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
exports.ContactController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const contact_service_1 = require("./contact.service");
const CreateContactDto_dto_1 = require("./dto/CreateContactDto.dto");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
let ContactController = class ContactController {
    contactService;
    constructor(contactService) {
        this.contactService = contactService;
    }
    async create(req, dto) {
        return this.contactService.create(req.user.studentId, dto);
    }
    async findMine(req) {
        return this.contactService.findByStudent(req.user.studentId);
    }
    async removeOwn(req, id) {
        return this.contactService.removeByStudent(req.user.studentId, id);
    }
    async findAll() {
        return this.contactService.findAll();
    }
    async findUnread() {
        return this.contactService.findUnread();
    }
    async repondre(id, dto) {
        return this.contactService.repondre(id, dto);
    }
    async marquerLu(id) {
        return this.contactService.marquerLu(id);
    }
    async remove(id) {
        return this.contactService.remove(id);
    }
};
exports.ContactController = ContactController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Envoyer la demande à l\'admin' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Demande envoyée avec succès' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateContactDto_dto_1.CreateContactDto]),
    __metadata("design:returntype", Promise)
], ContactController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, swagger_1.ApiOperation)({ summary: 'Voir mes messages envoyés à l\'admin' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ContactController.prototype, "findMine", null);
__decorate([
    (0, common_1.Delete)('me/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Supprimer mon message' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], ContactController.prototype, "removeOwn", null);
__decorate([
    (0, common_1.Get)('admin/all'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Lister tous les messages reçus' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ContactController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('admin/unread'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Lister les messages non lus' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ContactController.prototype, "findUnread", null);
__decorate([
    (0, common_1.Patch)('admin/:id/repondre'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Répondre à un message' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, CreateContactDto_dto_1.RepondreContactDto]),
    __metadata("design:returntype", Promise)
], ContactController.prototype, "repondre", null);
__decorate([
    (0, common_1.Patch)('admin/:id/lu'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Marquer un message comme lu' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], ContactController.prototype, "marquerLu", null);
__decorate([
    (0, common_1.Delete)('admin/:id'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Supprimer un message' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], ContactController.prototype, "remove", null);
exports.ContactController = ContactController = __decorate([
    (0, swagger_1.ApiTags)('Contact Admin'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, common_1.Controller)('contact'),
    __metadata("design:paramtypes", [contact_service_1.ContactService])
], ContactController);
//# sourceMappingURL=contact.controller.js.map