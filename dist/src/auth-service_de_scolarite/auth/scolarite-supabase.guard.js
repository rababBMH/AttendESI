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
exports.SupabaseScolariteGuard = void 0;
const common_1 = require("@nestjs/common");
const supabase_service_1 = require("../../auth-student/auth/supabase/supabase.service");
const prisma_service_1 = require("../../prisma.service");
let SupabaseScolariteGuard = class SupabaseScolariteGuard {
    supabaseService;
    prisma;
    constructor(supabaseService, prisma) {
        this.supabaseService = supabaseService;
        this.prisma = prisma;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const authHeader = request.headers['authorization'];
        if (!authHeader)
            throw new common_1.UnauthorizedException('Token manquant');
        const token = authHeader.split(' ')[1];
        const { data: { user }, error } = await this.supabaseService.client.auth.getUser(token);
        if (error || !user)
            throw new common_1.UnauthorizedException('Token invalide ou expiré');
        const scolarite = await this.prisma.serviceScolarite.findFirst({
            where: {
                OR: [
                    { auth_id: user.id },
                    { email: user.email },
                ],
            },
            select: {
                id: true,
                nom: true,
                prenom: true,
                email: true,
                role: true,
                auth_id: true,
                niveaux_autorises: true,
            },
        });
        if (!scolarite) {
            throw new common_1.UnauthorizedException('Accès refusé — compte scolarité introuvable');
        }
        if (!scolarite.auth_id) {
            await this.prisma.serviceScolarite.update({
                where: { id: scolarite.id },
                data: { auth_id: user.id },
            });
        }
        request.user = {
            ...user,
            scolariteId: scolarite.id,
            nom: scolarite.nom,
            prenom: scolarite.prenom,
            role: scolarite.role,
            niveaux_autorises: scolarite.niveaux_autorises,
        };
        return true;
    }
};
exports.SupabaseScolariteGuard = SupabaseScolariteGuard;
exports.SupabaseScolariteGuard = SupabaseScolariteGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [supabase_service_1.SupabaseService,
        prisma_service_1.PrismaService])
], SupabaseScolariteGuard);
//# sourceMappingURL=scolarite-supabase.guard.js.map