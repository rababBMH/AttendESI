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
Object.defineProperty(exports, "__esModule", { value: true });
exports.JustificatifService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const justificatif_dto_1 = require("./dto/justificatif.dto");
let JustificatifService = class JustificatifService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(studentId, dto) {
        const student = await this.prisma.etudiant.findUnique({ where: { id: studentId } });
        if (!student)
            throw new common_1.NotFoundException('Étudiant introuvable');
        const matiere = await this.prisma.matiere.findUnique({ where: { id: dto.id_matiere } });
        if (!matiere)
            throw new common_1.NotFoundException('Matière introuvable');
        return this.prisma.justificatif.create({
            data: {
                id_etudiant: studentId,
                id_matiere: dto.id_matiere,
                date_absence: new Date(dto.date_absence),
                type_justification: dto.type_justification,
                raison: dto.raison,
                document_url: dto.document_url ?? null,
                statut: justificatif_dto_1.StatutJustificatif.EN_ATTENTE,
            },
            include: { matiere: true },
        });
    }
    async findByStudent(studentId) {
        return this.prisma.justificatif.findMany({
            where: { id_etudiant: studentId },
            include: { matiere: true },
            orderBy: { created_at: 'desc' },
        });
    }
    async update(studentId, id, dto) {
        const j = await this.findOneOrFail(id);
        if (j.id_etudiant !== studentId)
            throw new common_1.ForbiddenException('Accès refusé');
        if (j.statut !== justificatif_dto_1.StatutJustificatif.EN_ATTENTE)
            throw new common_1.BadRequestException('Impossible de modifier un justificatif déjà traité');
        return this.prisma.justificatif.update({
            where: { id },
            data: { ...dto },
            include: { matiere: true },
        });
    }
    async remove(studentId, id) {
        const j = await this.findOneOrFail(id);
        if (j.id_etudiant !== studentId)
            throw new common_1.ForbiddenException('Accès refusé');
        if (j.statut !== justificatif_dto_1.StatutJustificatif.EN_ATTENTE)
            throw new common_1.BadRequestException('Impossible de supprimer un justificatif déjà traité');
        await this.prisma.justificatif.delete({ where: { id } });
        return { message: 'Justificatif annulé avec succès' };
    }
    async findAll() {
        return this.prisma.justificatif.findMany({
            include: {
                matiere: true,
                etudiant: { select: { id: true, nom: true, prenom: true, email: true, groupe: true } },
            },
            orderBy: { created_at: 'desc' },
        });
    }
    async updateStatut(id, dto) {
        await this.findOneOrFail(id);
        return this.prisma.justificatif.update({
            where: { id },
            data: { statut: dto.statut, commentaire: dto.commentaire ?? null, updated_at: new Date() },
            include: {
                matiere: true,
                etudiant: { select: { id: true, nom: true, prenom: true, email: true } },
            },
        });
    }
    async findOneOrFail(id) {
        const j = await this.prisma.justificatif.findUnique({ where: { id } });
        if (!j)
            throw new common_1.NotFoundException('Justificatif introuvable');
        return j;
    }
};
exports.JustificatifService = JustificatifService;
exports.JustificatifService = JustificatifService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], JustificatifService);
//# sourceMappingURL=justificatif.service.js.map