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
exports.TestController = void 0;
const common_1 = require("@nestjs/common");
const test_service_1 = require("./test.service");
const create_test_dto_1 = require("./dto/create-test.dto");
const swagger_1 = require("@nestjs/swagger");
const prof_supabase_guard_1 = require("../auth-prof/auth/prof-supabase.guard");
let TestController = class TestController {
    testService;
    absenceService;
    constructor(testService) {
        this.testService = testService;
    }
    async getMatieresCommunes(niveau, specialite, groupes, req) {
        const profAuthId = req.user.id;
        const groupesArray = Array.isArray(groupes)
            ? groupes
            : [groupes];
        if (!groupesArray || groupesArray.length === 0) {
            return [];
        }
        return await this.testService.getMatieresByNiveauGroupsAndProf(niveau, specialite, groupesArray, profAuthId);
    }
    create(createTestDto, req) {
        const profAuthId = req.user.id || req.user.sub;
        return this.testService.create(createTestDto, profAuthId);
    }
    async getEligible(matiereId, dateAbsence, niveau, specialite, groupIds) {
        return this.testService.getEligibleAbsentsForRemplacement(+matiereId, dateAbsence, niveau, specialite, groupIds);
    }
    async createRemplacement(dto, req) {
        const profAuthId = req.user.id || req.user.sub;
        return this.testService.createRemplacement(dto, profAuthId);
    }
};
exports.TestController = TestController;
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, common_1.Get)('matieres-communes/:niveau/:specialite'),
    (0, swagger_1.ApiOperation)({ summary: 'Obtenir les matières communes à plusieurs groupes' }),
    (0, swagger_1.ApiResponse)({ status: common_1.HttpStatus.OK, description: 'Liste des matières communes récupérée avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: common_1.HttpStatus.BAD_REQUEST, description: 'Paramètres de requête invalides.' }),
    (0, swagger_1.ApiQuery)({ name: 'groupes', type: [String], description: 'Ex: ?groupes=1&groupes=2' }),
    __param(0, (0, common_1.Param)('niveau')),
    __param(1, (0, common_1.Param)('specialite')),
    __param(2, (0, common_1.Query)('groupes')),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], TestController.prototype, "getMatieresCommunes", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Créer un test et envoyer une notification' }),
    (0, swagger_1.ApiResponse)({ status: common_1.HttpStatus.CREATED, description: 'Le test a été créé et la notification envoyée avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: common_1.HttpStatus.BAD_REQUEST, description: 'Données invalides.' }),
    (0, swagger_1.ApiResponse)({ status: common_1.HttpStatus.CONFLICT, description: 'Conflit d\'horaire.' }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_test_dto_1.CreateTestDto, Object]),
    __metadata("design:returntype", void 0)
], TestController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('eligible-absents'),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Liste des étudiants absents avec justificatif valide' }),
    (0, swagger_1.ApiResponse)({ status: common_1.HttpStatus.OK, description: 'Liste des étudiants absents récupérée avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: common_1.HttpStatus.BAD_REQUEST, description: 'Paramètres de requête invalides.' }),
    (0, swagger_1.ApiQuery)({ name: 'groupIds', type: [Number], description: 'Liste des IDs de groupes' }),
    __param(0, (0, common_1.Query)('matiereId')),
    __param(1, (0, common_1.Query)('dateAbsence')),
    __param(2, (0, common_1.Query)('niveau')),
    __param(3, (0, common_1.Query)('specialite')),
    __param(4, (0, common_1.Query)('groupIds', new common_1.ParseArrayPipe({ items: Number, separator: ',' }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, Array]),
    __metadata("design:returntype", Promise)
], TestController.prototype, "getEligible", null);
__decorate([
    (0, common_1.Post)('remplacement'),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Créer un test de remplacement et notifier les étudiants ciblés',
        description: 'Enregistre un test de type "Remplacement", l’affecte à une salle et envoie une notification push aux IDs étudiants fournis.'
    }),
    (0, swagger_1.ApiResponse)({
        status: common_1.HttpStatus.CREATED,
        description: 'Le remplacement a été créé et les notifications envoyées avec succès.'
    }),
    (0, swagger_1.ApiResponse)({ status: common_1.HttpStatus.UNAUTHORIZED, description: 'Token invalide ou expiré.' }),
    (0, swagger_1.ApiResponse)({ status: common_1.HttpStatus.BAD_REQUEST, description: 'Données invalides (ex: format de date incorrect).' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['titre', 'matiereId', 'date', 'heureDebut', 'heureFin', 'salle', 'niveau', 'groupIds', 'targetStudentIds'],
            properties: {
                titre: { type: 'string', example: 'Remplacement Contrôle Machine Learning' },
                matiereId: { type: 'integer', example: 5 },
                date: { type: 'string', format: 'date', example: '2026-03-25' },
                dateAbsence: { type: 'string', format: 'date', example: '2026-03-20' },
                heureDebut: { type: 'string', example: '09:00' },
                heureFin: { type: 'string', example: '10:30' },
                salle: { type: 'string', example: 'Amphi C' },
                niveau: { type: 'string', example: '4 ème année' },
                specialite: { type: 'string', example: 'IASD' },
                groupIds: {
                    type: 'array',
                    items: { type: 'integer' },
                    example: [1, 2],
                    description: 'Liste des IDs des groupes concernés'
                },
                targetStudentIds: {
                    type: 'array',
                    items: { type: 'string' },
                    example: ['auth_id_1', 'auth_id_2'],
                    description: 'Liste des IDs uniques (Supabase Auth ID) des étudiants bénéficiant du remplacement'
                }
            }
        }
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], TestController.prototype, "createRemplacement", null);
exports.TestController = TestController = __decorate([
    (0, swagger_1.ApiTags)('Envoyer_Test'),
    (0, common_1.Controller)('test'),
    __metadata("design:paramtypes", [test_service_1.TestService])
], TestController);
//# sourceMappingURL=test.controller.js.map