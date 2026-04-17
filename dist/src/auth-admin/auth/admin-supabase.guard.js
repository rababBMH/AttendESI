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
exports.SupabaseAdminGuard = void 0;
const common_1 = require("@nestjs/common");
const supabase_service_1 = require("../../auth-student/auth/supabase/supabase.service");
const prisma_service_1 = require("../../prisma.service");
let SupabaseAdminGuard = class SupabaseAdminGuard {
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
            throw new common_1.UnauthorizedException('Token d\'administration manquant');
        const token = authHeader.split(' ')[1];
        if (!token)
            throw new common_1.UnauthorizedException('Format du token invalide');
        const { data: { user }, error } = await this.supabaseService.client.auth.getUser(token);
        if (error || !user) {
            console.error("Supabase Auth Error:", error?.message);
            throw new common_1.UnauthorizedException('Session admin invalide ou expirée');
        }
        const admin = await this.prisma.admin.findFirst({
            where: {
                OR: [
                    { auth_id: user.id },
                    { email: user.email },
                ],
            },
            select: {
                id: true,
                nom: true,
                email: true,
                role: true,
                auth_id: true,
            },
        });
        if (!admin) {
            throw new common_1.UnauthorizedException('Accès refusé — Ce compte n\'a pas de privilèges Administrateur');
        }
        if (!admin.auth_id) {
            await this.prisma.admin.update({
                where: { id: admin.id },
                data: { auth_id: user.id },
            });
        }
        request.user = {
            ...user,
            adminId: admin.id,
            nom: admin.nom,
            role: admin.role,
        };
        return true;
    }
};
exports.SupabaseAdminGuard = SupabaseAdminGuard;
exports.SupabaseAdminGuard = SupabaseAdminGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [supabase_service_1.SupabaseService,
        prisma_service_1.PrismaService])
], SupabaseAdminGuard);
//# sourceMappingURL=admin-supabase.guard.js.map