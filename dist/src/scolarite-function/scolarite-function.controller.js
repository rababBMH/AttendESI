"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScolariteFunctionController = void 0;
const common_1 = require("@nestjs/common");
const scolarite_function_service_1 = require("./scolarite-function.service");
const create_scolarite_function_dto_1 = require("./dto/create-scolarite-function.dto");
const update_scolarite_function_dto_1 = require("./dto/update-scolarite-function.dto");
const swagger_1 = require("@nestjs/swagger");
const scolarite_supabase_guard_1 = require("../auth-service_de_scolarite/auth/scolarite-supabase.guard");
const platform_express_1 = require("@nestjs/platform-express");
const path = __importStar(require("path"));
const multer = __importStar(require("multer"));
const multerMemoryConfig = {
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedExts = ['.jpg', '.jpeg', '.png', '.pdf'];
        const allowedMimes = [
            'image/jpeg', 'image/jpg', 'image/png',
            'application/pdf', 'application/octet-stream',
        ];
        const ext = path.extname(file.originalname).toLowerCase();
        if (!allowedExts.includes(ext)) {
            return cb(new common_1.BadRequestException(`Extension "${ext}" non autorisée (PDF, JPG, PNG uniquement)`), false);
        }
        if (!allowedMimes.includes(file.mimetype)) {
            return cb(new common_1.BadRequestException(`Type MIME "${file.mimetype}" non autorisé`), false);
        }
        cb(null, true);
    },
};
let ScolariteFunctionController = class ScolariteFunctionController {
    scolariteFunctionService;
    constructor(scolariteFunctionService) {
        this.scolariteFunctionService = scolariteFunctionService;
    }
    async getAbsencesDashboard(req) {
        return this.scolariteFunctionService.getAbsencesDashboard(req.user.id);
    }
    async getGraphiqueAbsences(req, niveau) {
        return this.scolariteFunctionService.getGraphiqueAbsences(req.user.id, niveau);
    }
    async getScolariteProfile(req) {
        return this.scolariteFunctionService.getScolariteProfile(req.user.id);
    }
    async uploadFiles(files) {
        return this.scolariteFunctionService.uploadTempFiles(files);
    }
    async listTempFiles() {
        return this.scolariteFunctionService.listTempFiles();
    }
    async deleteTempFile(filename) {
        return this.scolariteFunctionService.deleteTempFile(filename);
    }
    async sendContact(files, sujet, description, req) {
        if (!sujet || !description) {
            throw new common_1.BadRequestException('sujet et description sont obligatoires');
        }
        return this.scolariteFunctionService.sendContact(files, sujet, description, req.user.id);
    }
    async getGraphiqueJustification(req, typeSeance) {
        return this.scolariteFunctionService.getGraphiqueJustification(req.user.id, typeSeance?.trim());
    }
    async getAllJustificatifs(req) {
        return this.scolariteFunctionService.getAllJustificatifs(req.user.id);
    }
    async getJustificatifs(req, search) {
        return this.scolariteFunctionService.getJustificatifs(req.user.id, search);
    }
    async valider(id, commentaire) {
        return this.scolariteFunctionService.validerJustificatif(id, commentaire);
    }
    async refuser(id, commentaire) {
        return this.scolariteFunctionService.refuserJustificatif(id, commentaire);
    }
    async getDetails(req, id) {
        return this.scolariteFunctionService.getJustificatifDetails(req.user.id, id);
    }
    async getAllPlanning(req) {
        return this.scolariteFunctionService.getAllPlanning(req.user.id);
    }
    async getEmploiDuTemps(req, filters) {
        const authId = req.user.id;
        if (filters?.niveau)
            filters.niveau = filters.niveau.trim();
        if (filters?.specialite)
            filters.specialite = filters.specialite.trim();
        return this.scolariteFunctionService.getEmploiDuTemps(authId, filters);
    }
    async getExamens(req) {
        const authId = req.user.id;
        return this.scolariteFunctionService.getExamens(authId);
    }
    async getSpecialites(req) {
        const authId = req.user.id;
        return this.scolariteFunctionService.getSpecialitesDisponibles(authId);
    }
    async getFiltres(req) {
        return this.scolariteFunctionService.getFiltresExamen(req.user.id);
    }
    async getSpecialitesBySituation(situation) {
        return this.scolariteFunctionService.getSpecialitesBySituation(situation);
    }
    async getEtudiantsExamen(req, situation, matiereId, salle, date, specialite, search) {
        return this.scolariteFunctionService.getEtudiantsPourExamen(req.user.id, situation, parseInt(matiereId), salle, date, specialite?.trim() || undefined, search?.trim() || undefined);
    }
    async validerAbsencesExamen(req, dto) {
        return this.scolariteFunctionService.validerAbsencesExamen(req.user.id, dto);
    }
    async getHistorique(req, salle) {
        return this.scolariteFunctionService.getHistoriqueAbsencesExamen(req.user.id, salle);
    }
    async rechercherParEtudiant(req, q, date) {
        if (!q?.trim()) {
            throw new common_1.BadRequestException('Le paramètre q (nom/prénom/matricule) est requis');
        }
        return this.scolariteFunctionService.rechercherAbsencesExamenParEtudiant(req.user.id, q.trim(), date);
    }
    async getEtudiantsModification(req, absenceId, search) {
        return this.scolariteFunctionService.getEtudiantsPourModification(req.user.id, absenceId, search?.trim() || undefined);
    }
    async modifierAbsences(req, absenceId, dto) {
        return this.scolariteFunctionService.modifierAbsencesExamen(req.user.id, absenceId, dto);
    }
    async getHistoriqueMessagesAdmin(req, search) {
        return this.scolariteFunctionService.getHistoriqueMessages(req.user.id, search);
    }
    async getHistoriqueAdmin(req, search) {
        return this.scolariteFunctionService.getHistoriqueMessagesAdmin(req.user.id, search?.trim());
    }
    async getDetailAdmin(req, contactId) {
        return this.scolariteFunctionService.getDetailMessageAdmin(req.user.id, contactId);
    }
};
exports.ScolariteFunctionController = ScolariteFunctionController;
__decorate([
    (0, common_1.Get)('absence/dashboard'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : dashboard principal' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getAbsencesDashboard", null);
__decorate([
    (0, common_1.Get)('absence/dashboard/graphique-absences'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : graphique absences par module' }),
    (0, swagger_1.ApiQuery)({ name: 'niveau', required: false, description: '1CS | 2CS | 3CS | 1CPI | 2CPI' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('niveau')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getGraphiqueAbsences", null);
__decorate([
    (0, common_1.Get)('get-profile/scolarite'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : profil' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getScolariteProfile", null);
__decorate([
    (0, common_1.Post)('contacter-admin/upload'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Upload temporaire (PDF/JPG/PNG — max 5 Mo, max 5 fichiers)' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            properties: {
                files: {
                    type: 'array',
                    items: { type: 'string', format: 'binary' },
                },
            },
        },
    }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('files', 5, multerMemoryConfig)),
    __param(0, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "uploadFiles", null);
__decorate([
    (0, common_1.Get)('contacter-admin/upload'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Lister les fichiers temporaires en attente' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "listTempFiles", null);
__decorate([
    (0, common_1.Delete)('contacter-admin/upload/:filename'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Supprimer un fichier temporaire avant envoi' }),
    (0, swagger_1.ApiParam)({ name: 'filename', description: 'Nom UUID du fichier temporaire' }),
    __param(0, (0, common_1.Param)('filename')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "deleteTempFile", null);
__decorate([
    (0, common_1.Post)('contacter-admin/send'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: '✅ Upload + envoi en une seule requête (recommandé)' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['sujet', 'description'],
            properties: {
                sujet: { type: 'string', example: 'Problème planning S2' },
                description: { type: 'string', example: 'Le planning du groupe 3 de 2CS n est pas affiché correctement.' },
                files: {
                    type: 'array',
                    items: { type: 'string', format: 'binary' },
                    description: 'Fichiers joints (optionnel)',
                },
            },
        },
    }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('files', 5, multerMemoryConfig)),
    __param(0, (0, common_1.UploadedFiles)()),
    __param(1, (0, common_1.Body)('sujet')),
    __param(2, (0, common_1.Body)('description')),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array, String, String, Object]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "sendContact", null);
__decorate([
    (0, common_1.Get)('justificatifs/dashboard/graphique-justification'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : graphique justification' }),
    (0, swagger_1.ApiQuery)({ name: 'typeSeance', required: false, description: 'EXAMEN | SEANCE_NORMALE' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('typeSeance')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getGraphiqueJustification", null);
__decorate([
    (0, common_1.Get)('justificatifs/all'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : tous les justificatifs sans filtre' }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getAllJustificatifs", null);
__decorate([
    (0, common_1.Get)('justificatifs/search'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : justificatifs filtrés (nom étudiant)' }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, description: 'Nom ou prénom étudiant' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getJustificatifs", null);
__decorate([
    (0, common_1.Patch)('justificatifs/:id/valider'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : valider justificatif' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('commentaire')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "valider", null);
__decorate([
    (0, common_1.Patch)('justificatifs/:id/refuser'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : refuser justificatif' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('commentaire')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "refuser", null);
__decorate([
    (0, common_1.Get)('justificatifs/:id'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : détails justificatif' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getDetails", null);
__decorate([
    (0, common_1.Get)('emploi/planning/all'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: `Scolarité : tous les plannings (niveaux autorisés)` }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getAllPlanning", null);
__decorate([
    (0, common_1.Get)('emploi-du-temps'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : emploi du temps filtré par niveau, spécialité' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_scolarite_function_dto_1.FilterEmploiDto]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getEmploiDuTemps", null);
__decorate([
    (0, common_1.Get)('examens'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: `Scolarité : tous les examens des niveaux autorisés` }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getExamens", null);
__decorate([
    (0, common_1.Get)('emploi/specialites'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: `Scolarité : spécialités disponibles par niveau autorisé` }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getSpecialites", null);
__decorate([
    (0, common_1.Get)('absence-examen/filtres'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Scolarité : filtres disponibles pour absence examen',
    }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getFiltres", null);
__decorate([
    (0, common_1.Get)('absence-examen/specialites'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Scolarité : spécialités disponibles pour un niveau',
    }),
    (0, swagger_1.ApiQuery)({ name: 'situation', required: true, example: '1CS' }),
    __param(0, (0, common_1.Query)('situation')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getSpecialitesBySituation", null);
__decorate([
    (0, common_1.Get)('absence-examen/etudiants'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Liste des étudiants pour saisie absence examen' }),
    (0, swagger_1.ApiQuery)({ name: 'situation', required: true, example: '2CS' }),
    (0, swagger_1.ApiQuery)({ name: 'matiereId', required: true, example: '5' }),
    (0, swagger_1.ApiQuery)({ name: 'salle', required: true, example: 'Amphi C' }),
    (0, swagger_1.ApiQuery)({ name: 'date', required: true, example: '2026-05-18' }),
    (0, swagger_1.ApiQuery)({ name: 'specialite', required: false, example: 'ISI' }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, example: 'Benali' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('situation')),
    __param(2, (0, common_1.Query)('matiereId')),
    __param(3, (0, common_1.Query)('salle')),
    __param(4, (0, common_1.Query)('date')),
    __param(5, (0, common_1.Query)('specialite')),
    __param(6, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getEtudiantsExamen", null);
__decorate([
    (0, common_1.Post)('absence-examen/valider'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarite : valider les absences d un examen' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_scolarite_function_dto_1.CreateAbsenceExamenDto]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "validerAbsencesExamen", null);
__decorate([
    (0, common_1.Get)('absence-examen/historique'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Historique absences examen (1ère date → aujourd\'hui)' }),
    (0, swagger_1.ApiQuery)({ name: 'salle', required: false, example: 'Amphi C' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('salle')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getHistorique", null);
__decorate([
    (0, common_1.Get)('absence-examen/historique/recherche-etudiant'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Rechercher absences examen par étudiant (nom/prénom/matricule)' }),
    (0, swagger_1.ApiQuery)({ name: 'q', required: true, example: 'Benali' }),
    (0, swagger_1.ApiQuery)({ name: 'date', required: false, example: '2026-05-10' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('q')),
    __param(2, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "rechercherParEtudiant", null);
__decorate([
    (0, common_1.Get)('absence-examen/modifier/:absenceId'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Récupérer liste étudiants d\'une absence pour modification' }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, example: 'Benali' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('absenceId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getEtudiantsModification", null);
__decorate([
    (0, common_1.Patch)('absence-examen/modifier/:absenceId'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Modifier absences d\'un examen existant' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('absenceId', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, create_scolarite_function_dto_1.ModifierAbsenceExamenDto]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "modifierAbsences", null);
__decorate([
    (0, common_1.Get)('contact-admin/messages-admin'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : messages reçus de l\'admin' }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getHistoriqueMessagesAdmin", null);
__decorate([
    (0, common_1.Get)('contact-admin/historique'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : messages reçus de l\'admin' }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getHistoriqueAdmin", null);
__decorate([
    (0, common_1.Get)('contact-admin/historique/:contactId'),
    (0, common_1.UseGuards)(scolarite_supabase_guard_1.SupabaseScolariteGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiOperation)({ summary: 'Scolarité : détail d\'un message admin' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('contactId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], ScolariteFunctionController.prototype, "getDetailAdmin", null);
exports.ScolariteFunctionController = ScolariteFunctionController = __decorate([
    (0, swagger_1.ApiTags)('Scolarité-function'),
    (0, common_1.Controller)('scolarite'),
    __metadata("design:paramtypes", [scolarite_function_service_1.ScolariteFunctionService])
], ScolariteFunctionController);
//# sourceMappingURL=scolarite-function.controller.js.map