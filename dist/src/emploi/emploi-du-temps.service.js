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
exports.EmploiDuTempsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let EmploiDuTempsService = class EmploiDuTempsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(dto) {
        await this.ensureMatiereExists(dto.id_matiere);
        await this.ensureProfExists(dto.id_prof);
        return this.prisma.emploiDuTemps.create({
            data: { ...dto },
            include: { matiere: true, professeur: true },
        });
    }
    async findByGroupe(groupe, type) {
        return this.prisma.emploiDuTemps.findMany({
            where: { groupe, ...(type ? { type_seance: type } : {}) },
            include: { matiere: true, professeur: true },
            orderBy: [{ jour: 'asc' }, { heure_debut: 'asc' }],
        });
    }
    async findByGroupeGroupedByDay(groupe, type) {
        const seances = await this.findByGroupe(groupe, type);
        const grouped = {};
        for (const s of seances) {
            if (!grouped[s.jour])
                grouped[s.jour] = [];
            grouped[s.jour].push(s);
        }
        return grouped;
    }
    async findAll() {
        return this.prisma.emploiDuTemps.findMany({
            include: { matiere: true, professeur: true },
            orderBy: [{ groupe: 'asc' }, { jour: 'asc' }, { heure_debut: 'asc' }],
        });
    }
    async update(id, dto) {
        await this.findOneOrFail(id);
        if (dto.id_matiere)
            await this.ensureMatiereExists(dto.id_matiere);
        if (dto.id_prof)
            await this.ensureProfExists(dto.id_prof);
        return this.prisma.emploiDuTemps.update({
            where: { id },
            data: { ...dto },
            include: { matiere: true, professeur: true },
        });
    }
    async remove(id) {
        await this.findOneOrFail(id);
        await this.prisma.emploiDuTemps.delete({ where: { id } });
        return { message: 'Séance supprimée avec succès' };
    }
    async findOneOrFail(id) {
        const e = await this.prisma.emploiDuTemps.findUnique({ where: { id } });
        if (!e)
            throw new common_1.NotFoundException('Séance introuvable');
        return e;
    }
    async ensureMatiereExists(id) {
        const m = await this.prisma.matiere.findUnique({ where: { id } });
        if (!m)
            throw new common_1.NotFoundException('Matière introuvable');
    }
    async ensureProfExists(id) {
        const p = await this.prisma.professeur.findUnique({ where: { id_prof: id } });
        if (!p)
            throw new common_1.NotFoundException('Professeur introuvable');
    }
};
exports.EmploiDuTempsService = EmploiDuTempsService;
exports.EmploiDuTempsService = EmploiDuTempsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], EmploiDuTempsService);
//# sourceMappingURL=emploi-du-temps.service.js.map