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
exports.EmploiDuTempsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const emploi_du_temps_service_1 = require("./emploi-du-temps.service");
const emploi_dto_1 = require("./dto/emploi.dto");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
let EmploiDuTempsController = class EmploiDuTempsController {
    emploiService;
    constructor(emploiService) {
        this.emploiService = emploiService;
    }
    async findMine(req, type) {
        return this.emploiService.findByGroupeGroupedByDay(req.user.groupe, type);
    }
    async findByGroupe(groupe, type) {
        return this.emploiService.findByGroupeGroupedByDay(groupe, type);
    }
    async findAll() {
        return this.emploiService.findAll();
    }
    async create(dto) {
        return this.emploiService.create(dto);
    }
    async update(id, dto) {
        return this.emploiService.update(id, dto);
    }
    async remove(id) {
        return this.emploiService.remove(id);
    }
};
exports.EmploiDuTempsController = EmploiDuTempsController;
__decorate([
    (0, common_1.Get)('me'),
    (0, swagger_1.ApiOperation)({ summary: 'Mon emploi du temps groupé par jour' }),
    (0, swagger_1.ApiQuery)({ name: 'type', enum: emploi_dto_1.TypeSeance, required: false }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], EmploiDuTempsController.prototype, "findMine", null);
__decorate([
    (0, common_1.Get)('groupe/:groupe'),
    (0, swagger_1.ApiQuery)({ name: 'type', enum: emploi_dto_1.TypeSeance, required: false }),
    __param(0, (0, common_1.Param)('groupe', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, String]),
    __metadata("design:returntype", Promise)
], EmploiDuTempsController.prototype, "findByGroupe", null);
__decorate([
    (0, common_1.Get)('admin/all'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Toutes les séances' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmploiDuTempsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Créer une séance' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [emploi_dto_1.CreateEmploiDto]),
    __metadata("design:returntype", Promise)
], EmploiDuTempsController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Modifier une séance' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, emploi_dto_1.UpdateEmploiDto]),
    __metadata("design:returntype", Promise)
], EmploiDuTempsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: '[Admin] Supprimer une séance' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EmploiDuTempsController.prototype, "remove", null);
exports.EmploiDuTempsController = EmploiDuTempsController = __decorate([
    (0, swagger_1.ApiTags)('Emploi du Temps'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, common_1.Controller)('emploi-du-temps'),
    __metadata("design:paramtypes", [emploi_du_temps_service_1.EmploiDuTempsService])
], EmploiDuTempsController);
//# sourceMappingURL=emploi-du-temps.controller.js.map