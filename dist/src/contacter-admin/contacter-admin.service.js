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
exports.ContacterAdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
let ContacterAdminService = class ContacterAdminService {
    prisma;
    supabase;
    constructor(prisma, supabase) {
        this.prisma = prisma;
        this.supabase = supabase;
    }
    async createRequest(dto, authId) {
        const student = await this.prisma.etudiant.findUnique({
            where: { auth_id: authId },
            select: { nom: true, prenom: true }
        });
        return await this.prisma.contact_admin.create({
            data: {
                sujet: dto.sujet,
                description: dto.description,
                senderName: student ? `${student.prenom} ${student.nom}` : 'Étudiant Inconnu',
                authId: authId,
                createdAt: new Date(),
                role: "Etudiant",
                user: "etudiant"
            },
        });
    }
    async createProfRequest(dto, authId) {
        const prof = await this.prisma.professeur.findUnique({
            where: { auth_id: authId },
            select: { nom: true, prenom: true }
        });
        return await this.prisma.contact_admin.create({
            data: {
                sujet: dto.sujet,
                description: dto.description,
                senderName: prof ? `${prof.prenom} ${prof.nom}` : 'Prof Inconnu',
                authId: authId,
                createdAt: new Date(),
                role: "Prof",
                user: "professeur"
            },
        });
    }
};
exports.ContacterAdminService = ContacterAdminService;
exports.ContacterAdminService = ContacterAdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, supabase_service_1.SupabaseService])
], ContacterAdminService);
//# sourceMappingURL=contacter-admin.service.js.map