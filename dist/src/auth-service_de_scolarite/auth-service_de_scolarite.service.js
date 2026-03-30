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
exports.AuthServiceDeScolariteService = void 0;
const common_1 = require("@nestjs/common");
const auth_prof_service_1 = require("../auth-prof/auth-prof.service");
const prisma_service_1 = require("../prisma.service");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
const auth_service_1 = require("../auth-student/auth.service");
let AuthServiceDeScolariteService = class AuthServiceDeScolariteService {
    enseignantService;
    prisma;
    supabase;
    authService;
    constructor(enseignantService, prisma, supabase, authService) {
        this.enseignantService = enseignantService;
        this.prisma = prisma;
        this.supabase = supabase;
        this.authService = authService;
    }
    async loginScolarite(loginDto) {
        const staff = await this.prisma.serviceScolarite.findUnique({
            where: { email: loginDto.email }
        });
        if (!staff)
            throw new common_1.UnauthorizedException('Accès refusé : Vous n\'avez pas les droits d\'administration nécessaires');
        const { data, error } = await this.supabase.client.auth.signInWithPassword({
            email: loginDto.email,
            password: loginDto.password,
        });
        if (error)
            throw new common_1.UnauthorizedException('Identifiants invalides');
        return {
            role: 'scolarite',
            user: { ...data.user, info: staff },
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token
        };
    }
    async refreshToken(refreshToken) {
        const { data, error } = await this.supabase.client.auth.refreshSession({
            refresh_token: refreshToken,
        });
        if (error || !data.session) {
            throw new common_1.UnauthorizedException('Jeton de rafraîchissement invalide ou expiré');
        }
        return {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_in: data.session.expires_in,
            role: 'scolarite',
            user: data.user,
        };
    }
    async sendOTP(sendOtpDto) {
        return this.authService.sendOtp(sendOtpDto.email);
    }
    async logOut() {
        return this.enseignantService.logoutProf();
    }
    async sync() {
        const ServicesScolarite = await this.prisma.serviceScolarite.findMany();
        console.log(`📊 Found ${ServicesScolarite.length} services de scolarité in local database.`);
        if (ServicesScolarite.length === 0) {
            console.warn(' No services de scolarité found to sync. Please check your "ServiceScolarite" table content.');
            return [];
        }
        const results = [];
        for (const Service of ServicesScolarite) {
            const email = Service.email;
            console.log(`🔄 Syncing: ${Service.nom} ${Service.prenom}...`);
            const { data, error } = await this.supabase.client.auth.admin.createUser({
                email: email,
                email_confirm: true,
                user_metadata: {
                    nom: Service.nom,
                    prenom: Service.prenom,
                }
            });
            if (error) {
                console.error(`❌ Failed for ${email}:`, error.message);
                results.push({ email, status: 'Error', message: error.message });
            }
            else {
                results.push({ email, status: 'Success', userId: data.user.id });
            }
        }
        console.log('✅ Sync process finished.');
        return results;
    }
    async verifyResetOtp(verifyOtpDto) {
        const { email, otp } = verifyOtpDto;
        const { data, error } = await this.supabase.client.auth.verifyOtp({
            email,
            token: otp,
            type: 'recovery',
        });
        if (error) {
            throw new common_1.UnauthorizedException('Code invalide ou expiré');
        }
        return {
            message: 'OTP validé avec succès',
            access_token: data.session?.access_token
        };
    }
    async resetPassword(resetDto) {
        const { error: updateError } = await this.supabase.client.auth.updateUser({
            password: resetDto.newPassword,
        });
        if (updateError) {
            throw new common_1.BadRequestException(`Erreur lors de la mise à jour: ${updateError.message}`);
        }
        return { message: 'Réinitialisation du mot de passe réussie' };
    }
};
exports.AuthServiceDeScolariteService = AuthServiceDeScolariteService;
exports.AuthServiceDeScolariteService = AuthServiceDeScolariteService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [auth_prof_service_1.EnseignantService, prisma_service_1.PrismaService, supabase_service_1.SupabaseService, auth_service_1.AuthService])
], AuthServiceDeScolariteService);
//# sourceMappingURL=auth-service_de_scolarite.service.js.map