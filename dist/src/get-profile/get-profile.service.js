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
exports.GetProfileService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
let GetProfileService = class GetProfileService {
    prisma;
    supabase;
    constructor(prisma, supabase) {
        this.prisma = prisma;
        this.supabase = supabase;
    }
    async getStudentProfile(authId) {
        const student = await this.prisma.etudiant.findUnique({
            where: { auth_id: authId },
            select: {
                nom: true,
                prenom: true,
                photo_url: true,
                willaya_naiss: true,
                date_naissance: true,
                situation: true,
                groupe: true,
                specialite: true,
            },
        });
        if (!student) {
            throw new common_1.NotFoundException('Étudiant non trouvé dans la base de données');
        }
        return student;
    }
    async getProfProfile(authId) {
        const prof = await this.prisma.professeur.findUnique({
            where: { auth_id: authId },
            select: {
                nom: true,
                prenom: true,
                photo_url: true,
                willaya_naiss: true,
                date_naissance: true,
                description: true,
            },
        });
        if (!prof) {
            throw new common_1.NotFoundException('Étudiant non trouvé dans la base de données');
        }
        return prof;
    }
    async getScolariteProfile(authId) {
        const scolarite = await this.prisma.serviceScolarite.findFirst({
            where: { auth_id: authId },
            select: {
                nom: true,
                prenom: true,
                email: true,
                role: true,
                niveaux_autorises: true,
                cycle_responsable: true,
            },
        });
        if (!scolarite)
            throw new common_1.NotFoundException('Compte scolarité introuvable');
        return {
            nom_complet: `${scolarite.nom} ${scolarite.prenom}`,
            email: scolarite.email,
            role: 'Service de scolarité',
            etablissement: "École Supérieure d'Informatique – ESI",
            statut: 'Actif',
            niveaux_autorises: scolarite.niveaux_autorises,
            cycle_responsable: scolarite.cycle_responsable ?? 'TOUS',
        };
    }
};
exports.GetProfileService = GetProfileService;
exports.GetProfileService = GetProfileService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, supabase_service_1.SupabaseService])
], GetProfileService);
//# sourceMappingURL=get-profile.service.js.map