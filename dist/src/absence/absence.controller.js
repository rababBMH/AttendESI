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
const prof_supabase_guard_1 = require("../auth-prof/auth/prof-supabase.guard");
const create_absence_dto_1 = require("./dto/create-absence.dto");
const supabase_guard_1 = require("../auth-student/auth/supabase/supabase.guard");
let AbsenceController = class AbsenceController {
    absenceService;
    constructor(absenceService) {
        this.absenceService = absenceService;
    }
    async getAccueil(req) {
        console.log('User from request:', req.user);
        return this.absenceService.getAccueil(req.user.id);
    }
    async getNiveaux(req) {
        const authId = req.user.id;
        return this.absenceService.getNiveaux(authId);
    }
    async getSpecs(req) {
        return await this.absenceService.getOnlyExistingSpecialites();
    }
    async getGroupes(niveau, req, specialite) {
        return this.absenceService.getGroupesByNiveau(niveau, req.user.id, specialite || null);
    }
    async getMatieres(niveau, specialite, groupe, req) {
        return this.absenceService.getMatieresByNiveauGroupAndProf(niveau, specialite, groupe, req.user.id);
    }
    async getEtudiants(niveau, specialite, groupe, matiereId, req) {
        const groupeNumber = parseInt(groupe, 10);
        return this.absenceService.getEtudiantsAppel(niveau, specialite, groupeNumber, matiereId);
    }
    async getListe(niveau, specialite, groupe, matiereId) {
        if (!niveau || !groupe || !matiereId) {
            throw new common_1.BadRequestException('Le niveau, le groupe et la matière sont obligatoires.');
        }
        const matiereIdNumber = parseInt(matiereId, 10);
        const groupeINT = Number(groupe);
        return this.absenceService.getEtudiantsAvecStatistiques(niveau, groupeINT, matiereIdNumber, specialite);
    }
    async handleAppel(body, req) {
        const { matiereId, date, absents, presents, niveau, specialite, groupe, heureDebut } = body;
        const profAuthId = req.user.id;
        return await this.absenceService.enregistrerAppelGlobal(Number(matiereId), date, absents, presents, groupe, niveau, specialite, profAuthId, heureDebut);
    }
    async getListePourModification(matiereId, date, niveau, specialite, groupe, heureDebut) {
        return await this.absenceService.getListePourModification(Number(matiereId), date, niveau, specialite, Number(groupe), heureDebut);
    }
    async handleModifierAppel(body) {
        return await this.absenceService.ModifierAppel(body);
    }
    async downloadExcel(niveau, specialite, groupe, matiereId, res) {
        return await this.absenceService.exportStatsToExcel(niveau, specialite, groupe, matiereId, res);
    }
    async genererSessionQR(dto, req) {
        console.log('Données reçues:', dto);
        const profAuthId = req.user.id;
        return this.absenceService.genererSessionQRCode(dto.matiereId, dto.groupe, dto.niveau, dto.specialite, profAuthId, dto.heureDebut);
    }
    async scannerQR(dto, req) {
        console.log('Données de scan reçues:', dto);
        const studentAuthId = req.user.id;
        return this.absenceService.scannerQRCodeEtudiant(dto.seanceId, studentAuthId);
    }
    async getMyAlerts(req) {
        const studentAuthId = req.user.id;
        return await this.absenceService.checkStudentAssiduiteAlerts(studentAuthId);
    }
    async markAlertAsRead(alertId) {
        return await this.absenceService.markAlertAsRead(alertId);
    }
};
exports.AbsenceController = AbsenceController;
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, common_1.Get)('accueil'),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer l\'accueil de l\'étudiant' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Accueil récupéré avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Étudiant non trouvé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getAccueil", null);
__decorate([
    (0, common_1.Get)('niveaux'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : liste des niveaux' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'niveaux récupérés avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Aucun niveau trouvé.' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getNiveaux", null);
__decorate([
    (0, common_1.Get)('specialites'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer les spécialités par niveau pour le prof connecté' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getSpecs", null);
__decorate([
    (0, common_1.Get)('groupes/:niveau'),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : groupes par niveau' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Groupes récupérés avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Aucun groupe trouvé pour le niveau fourni.' }),
    (0, swagger_1.ApiQuery)({ name: 'specialite', required: false, type: String, description: 'Spécialité optionnelle (ex: SIW, ISI, IASD, CS)' }),
    __param(0, (0, common_1.Param)('niveau')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Query)('specialite')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getGroupes", null);
__decorate([
    (0, common_1.Get)('matieres/:groupe'),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : matières par groupe' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Matières récupérées avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Aucune matière trouvée pour les critères fournis.' }),
    (0, swagger_1.ApiQuery)({ name: 'specialite', required: false, type: String, description: 'Spécialité optionnelle (ex: SIW, ISI, IASD, CS)' }),
    __param(0, (0, common_1.Query)('niveau')),
    __param(1, (0, common_1.Query)('specialite')),
    __param(2, (0, common_1.Query)('groupe')),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getMatieres", null);
__decorate([
    (0, common_1.Get)('etudiants/:groupe'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : liste étudiants par groupe' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Étudiants récupérés avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Aucun étudiant trouvé pour le groupe fourni.' }),
    (0, swagger_1.ApiQuery)({ name: 'specialite', required: false, type: String, description: 'Spécialité optionnelle (ex: SIW, ISI, IASD, CS)' }),
    __param(0, (0, common_1.Query)('niveau')),
    __param(1, (0, common_1.Query)('specialite')),
    __param(2, (0, common_1.Query)('groupe')),
    __param(3, (0, common_1.Query)('matiereId')),
    __param(4, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Number, Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getEtudiants", null);
__decorate([
    (0, common_1.Get)('liste/:groupe/:matiereId'),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : liste absences avec compteurs (nombre absence-presence-absence justifiee)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Liste des absences récupérée avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Paramètres invalides (niveau, groupe ou matière manquants).' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Aucune donnée trouvée pour les critères fournis.' }),
    (0, swagger_1.ApiQuery)({ name: 'specialite', required: false, type: String, description: 'Spécialité optionnelle (ex: SIW, ISI, IASD, CS)' }),
    __param(0, (0, common_1.Query)('niveau')),
    __param(1, (0, common_1.Query)('specialite')),
    __param(2, (0, common_1.Query)('groupe')),
    __param(3, (0, common_1.Query)('matiereId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, String]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getListe", null);
__decorate([
    (0, common_1.Post)('marquerAbsences'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Prof : marquer les absences' }),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                matiereId: {
                    type: 'number',
                    description: 'L\'ID de la matière concernée',
                    example: 5
                },
                date: {
                    type: 'string',
                    description: 'Date de la séance (format YYYY-MM-DD)',
                    example: '2026-03-14'
                },
                niveau: {
                    type: 'string',
                    description: 'Ex: 1 ère année, 2 ème année...',
                    example: '2CS'
                },
                specialite: {
                    type: 'string',
                    description: 'Ex: CP, IASD, ISI...',
                    example: 'ISI'
                },
                groupe: {
                    type: 'number',
                    description: 'Ex: groupe 01, groupe 02...',
                    example: 2
                },
                heureDebut: {
                    type: 'string',
                    description: 'Heure de début de la séance (format HH:MM)',
                    example: '08:30'
                },
                absents: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Liste des UUIDs des étudiants absents',
                    example: ['uuid-abc-123', 'uuid-def-456']
                },
                presents: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Liste des UUIDs des étudiants présents',
                    example: ['uuid-ghi-789', 'uuid-jkl-012']
                }
            },
            required: ['matiereId', 'date', 'niveau', 'specialite', 'groupe', 'absents', 'presents']
        }
    }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Appel enregistré avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Données invalides pour l\'enregistrement de l\'appel.' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "handleAppel", null);
__decorate([
    (0, common_1.Get)('edit-list'),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer la liste d\'appel pour modification' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Liste pour modification récupérée avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Aucun enregistrement trouvé pour la date/matière fournie.' }),
    (0, swagger_1.ApiQuery)({ name: 'specialite', required: false, type: String, description: 'Spécialité optionnelle (ex: SIW, ISI, IASD, CS)' }),
    __param(0, (0, common_1.Query)('matiereId')),
    __param(1, (0, common_1.Query)('date')),
    __param(2, (0, common_1.Query)('niveau')),
    __param(3, (0, common_1.Query)('specialite')),
    __param(4, (0, common_1.Query)('groupe')),
    __param(5, (0, common_1.Query)('heureDebut')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getListePourModification", null);
__decorate([
    (0, common_1.Put)('modifier'),
    (0, swagger_1.ApiOperation)({ summary: 'Modifier la feuille d\'absence d\'une séance existante' }),
    (0, swagger_1.ApiBody)({ type: create_absence_dto_1.ModifierAppelDto }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Appel modifié avec succès.' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Données invalides pour la modification.' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_absence_dto_1.ModifierAppelDto]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "handleModifierAppel", null);
__decorate([
    (0, common_1.Get)('export-excel/:niveau/:specialite/:groupe/:matiereId'),
    (0, swagger_1.ApiOperation)({ summary: 'Télécharger les statistiques sous format Excel' }),
    (0, swagger_1.ApiQuery)({ name: 'specialite', required: false, type: String, description: 'Spécialité optionnelle (ex: SIW, ISI, IASD, CS)' }),
    __param(0, (0, common_1.Param)('niveau')),
    __param(1, (0, common_1.Param)('specialite')),
    __param(2, (0, common_1.Param)('groupe')),
    __param(3, (0, common_1.Param)('matiereId')),
    __param(4, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, Number, Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "downloadExcel", null);
__decorate([
    (0, common_1.UseGuards)(prof_supabase_guard_1.SupabaseProfGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Post)('qr/generer'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_absence_dto_1.GenererQrDto, Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "genererSessionQR", null);
__decorate([
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Post)('qr/scanner'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_absence_dto_1.ScannerQrDto, Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "scannerQR", null);
__decorate([
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Get)('student-alerts'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "getMyAlerts", null);
__decorate([
    (0, common_1.UseGuards)(supabase_guard_1.SupabaseAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Post)('student-alerts/read/:alertId'),
    __param(0, (0, common_1.Param)('alertId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AbsenceController.prototype, "markAlertAsRead", null);
exports.AbsenceController = AbsenceController = __decorate([
    (0, common_1.Controller)('absence'),
    __metadata("design:paramtypes", [absence_service_1.AbsenceService])
], AbsenceController);
//# sourceMappingURL=absence.controller.js.map