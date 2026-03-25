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
exports.ContactService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const CreateContactDto_dto_1 = require("./dto/CreateContactDto.dto");
let ContactService = class ContactService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(studentId, dto) {
        const student = await this.prisma.etudiant.findUnique({
            where: { id: studentId },
        });
        if (!student)
            throw new common_1.NotFoundException('Étudiant introuvable');
        return this.prisma.contactAdmin.create({
            data: {
                id_etudiant: studentId,
                sujet: dto.sujet,
                description: dto.description,
                statut: CreateContactDto_dto_1.StatutMessage.NON_LU,
            },
            include: {
                etudiant: {
                    select: { id: true, nom: true, prenom: true, email: true, groupe: true },
                },
            },
        });
    }
    async findByStudent(studentId) {
        return this.prisma.contactAdmin.findMany({
            where: { id_etudiant: studentId },
            orderBy: { created_at: 'desc' },
        });
    }
    async removeByStudent(studentId, id) {
        const msg = await this.findOneOrFail(id);
        if (msg.id_etudiant !== studentId)
            throw new common_1.ForbiddenException('Accès refusé');
        await this.prisma.contactAdmin.delete({ where: { id } });
        return { message: 'Message supprimé avec succès' };
    }
    async findAll() {
        return this.prisma.contactAdmin.findMany({
            include: {
                etudiant: {
                    select: { id: true, nom: true, prenom: true, email: true, groupe: true },
                },
            },
            orderBy: { created_at: 'desc' },
        });
    }
    async findUnread() {
        return this.prisma.contactAdmin.findMany({
            where: { statut: CreateContactDto_dto_1.StatutMessage.NON_LU },
            include: {
                etudiant: {
                    select: { id: true, nom: true, prenom: true, email: true },
                },
            },
            orderBy: { created_at: 'desc' },
        });
    }
    async repondre(id, dto) {
        await this.findOneOrFail(id);
        return this.prisma.contactAdmin.update({
            where: { id },
            data: {
                reponse: dto.reponse,
                statut: CreateContactDto_dto_1.StatutMessage.REPONDU,
                updated_at: new Date(),
            },
            include: {
                etudiant: {
                    select: { id: true, nom: true, prenom: true, email: true },
                },
            },
        });
    }
    async marquerLu(id) {
        await this.findOneOrFail(id);
        return this.prisma.contactAdmin.update({
            where: { id },
            data: { statut: CreateContactDto_dto_1.StatutMessage.LU, updated_at: new Date() },
        });
    }
    async remove(id) {
        await this.findOneOrFail(id);
        await this.prisma.contactAdmin.delete({ where: { id } });
        return { message: 'Message supprimé avec succès' };
    }
    async findOneOrFail(id) {
        const msg = await this.prisma.contactAdmin.findUnique({ where: { id } });
        if (!msg)
            throw new common_1.NotFoundException('Message introuvable');
        return msg;
    }
};
exports.ContactService = ContactService;
exports.ContactService = ContactService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ContactService);
//# sourceMappingURL=contact.service.js.map