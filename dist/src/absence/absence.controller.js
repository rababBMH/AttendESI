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
exports.AbsenceController = void 0;
const common_1 = require("@nestjs/common");
const absence_service_1 = require("./absence.service");
const swagger_1 = require("@nestjs/swagger");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
let AbsenceController = class AbsenceController {
    absenceService;
    constructor(absenceService) {
        this.absenceService = absenceService;
    }
    async getAccueil(req) {
        return this.absenceService.getAccueil(req.user.id);
    }
};
exports.AbsenceController = AbsenceController;
__decorate([
    (0, common_1.Get)('accueil'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer l\'accueil de l\'étudiant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Accueil récupéré avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Étudiant non trouvé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getAccueil", null);
exports.AbsenceController = AbsenceController = __decorate([
    (0, common_1.Controller)('absence'),
    __metadata("design:paramtypes", [absence_service_1.AbsenceService])
], AbsenceController);
//# sourceMappingURL=absence.controller.js.map