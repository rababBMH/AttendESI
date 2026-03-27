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
exports.SupabaseAuthGuard = void 0;
const common_1 = require("@nestjs/common");
const supabase_service_1 = require("./supabase.service");
const prisma_service_1 = require("../../../prisma.service");
let SupabaseAuthGuard = class SupabaseAuthGuard {
    supabaseService;
    prisma;
    constructor(supabaseService, prisma) {
        this.supabaseService = supabaseService;
        this.prisma = prisma;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const authHeader = request.headers['authorization'];
        if (!authHeader) {
            console.log('No Authorization header found');
            throw new common_1.UnauthorizedException('il y a un problème avec le token');
        }
        const token = authHeader.split(' ')[1];
        const { data: { user }, error } = await this.supabaseService.client.auth.getUser(token);
        if (error || !user) {
            console.log('Supabase Auth Error:', error?.message);
            throw new common_1.UnauthorizedException('Le token est invalide ou a expiré');
        }
        const student = await this.prisma.etudiant.findFirst({
            where: { auth_id: user.id },
            select: { id: true, groupe: true, nom: true, prenom: true, email: true, role: true },
        });
        if (!student) {
            throw new common_1.UnauthorizedException('Étudiant introuvable');
        }
        request.user = {
            ...user,
            studentId: student.id,
            groupe: student.groupe,
            nom: student.nom,
            prenom: student.prenom,
            role: student.role,
        };
        request.user = user;
        return true;
    }
};
exports.SupabaseAuthGuard = SupabaseAuthGuard;
exports.SupabaseAuthGuard = SupabaseAuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [supabase_service_1.SupabaseService,
        prisma_service_1.PrismaService])
], SupabaseAuthGuard);
//# sourceMappingURL=supabase.guard.js.map