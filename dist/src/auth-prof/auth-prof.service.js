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
exports.EnseignantService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
const auth_service_1 = require("../auth-student/auth.service");
let EnseignantService = class EnseignantService {
    prisma;
    supabase;
    authService;
    constructor(prisma, supabase, authService) {
        this.prisma = prisma;
        this.supabase = supabase;
        this.authService = authService;
    }
    async loginProf(loginDto) {
        const { data, error } = await this.supabase.client.auth.signInWithPassword({
            email: loginDto.email,
            password: loginDto.password,
        });
        if (error) {
            throw new common_1.UnauthorizedException('L\'email ou le mot de passe est incorrect');
        }
        return {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            role: 'professor',
            user: data.user,
        };
    }
    async sendOtp(SendOtpDto) {
        return this.authService.sendOtp(SendOtpDto.email);
    }
    async verifyOtp(VerifyOtpDto) {
        return this.authService.verifyResetOtp(VerifyOtpDto.email, VerifyOtpDto.otp);
    }
    async logoutProf() {
        const { error } = await this.supabase.client.auth.signOut();
        if (error)
            throw new common_1.UnauthorizedException('Erreur lors de la déconnexion');
        return { message: 'Déconnexion réussie' };
    }
    async refreshToken(refreshToken) {
        const { data, error } = await this.supabase.client.auth.refreshSession({
            refresh_token: refreshToken,
        });
        if (error || !data.session) {
            throw new common_1.UnauthorizedException('Invalid or expired refresh token');
        }
        return {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_in: data.session.expires_in,
            role: 'professor',
            user: data.user,
        };
    }
    async syncProfToAuth() {
        const professors = await this.prisma.professeur.findMany();
        console.log(`📊 Found ${professors.length} professors in local database.`);
        if (professors.length === 0) {
            console.warn('⚠️ No professors found to sync. Please check your "professeur" table content.');
            return [];
        }
        const results = [];
        for (const professor of professors) {
            const email = professor.email;
            console.log(`🔄 Syncing: ${professor.nom} ${professor.prenom}...`);
            const { data, error } = await this.supabase.client.auth.admin.createUser({
                email: email,
                email_confirm: true,
                user_metadata: {
                    nom: professor.nom,
                    prenom: professor.prenom,
                }
            });
            if (error) {
                console.error(` Failed for ${email}:`, error.message);
                results.push({ email, status: 'Error', message: error.message });
            }
            else {
                results.push({ email, status: 'Success', userId: data.user.id });
            }
        }
        console.log('✅ Sync process finished.');
        return results;
    }
    async resetPassword(ResetPasswordDto) {
        const { email, otp, newPassword } = ResetPasswordDto;
        const isOtpValid = await this.authService.verifyResetOtp(email, otp);
        if (!isOtpValid) {
            throw new common_1.UnauthorizedException("Code OTP invalide ou expiré pour la réinitialisation");
        }
        const { data: userData, error: userError } = await this.supabase.client.auth.admin.listUsers();
        const user = userData.users.find(u => u.email === email);
        if (userError || !user) {
            throw new common_1.BadRequestException("Utilisateur non trouvé");
        }
        const { error } = await this.supabase.client.auth.admin.updateUserById(user.id, { password: newPassword });
        if (error)
            throw new common_1.BadRequestException(error.message);
        return { message: "Mot de passe réinitialisé avec succès" };
    }
};
exports.EnseignantService = EnseignantService;
exports.EnseignantService = EnseignantService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        supabase_service_1.SupabaseService,
        auth_service_1.AuthService])
], EnseignantService);
//# sourceMappingURL=auth-prof.service.js.map