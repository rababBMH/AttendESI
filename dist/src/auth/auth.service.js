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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const supabase_service_1 = require("./auth/supabase/supabase.service");
let AuthService = class AuthService {
    supabaseService;
    prisma;
    constructor(supabaseService) {
        this.supabaseService = supabaseService;
    }
    async loginStudent(authCredentialsDto) {
        const fackemail = `${authCredentialsDto.n_inscription}@esi-sba.dz`;
        const { data, error } = await this.supabaseService.client.auth.signInWithPassword({
            email: fackemail,
            password: authCredentialsDto.password,
        });
        if (error) {
            throw new common_1.UnauthorizedException('L\'email ou le mot de passe est incorrect');
        }
        return {
            message: "connexion réussie",
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_in: data.session.expires_in,
            user: data.user,
        };
    }
    async refresh(refreshToken) {
        const { data, error } = await this.supabaseService.client.auth.refreshSession({
            refresh_token: refreshToken,
        });
        if (error)
            throw new common_1.UnauthorizedException('session terminee, veuillez vous reconnecter');
        return data.session;
    }
    async sendOTP(forgotPasswordDto) {
        const { email } = forgotPasswordDto;
        const { error } = await this.supabaseService.client.auth.signInWithOtp({
            email: email,
            options: {
                shouldCreateUser: false,
            },
        });
        if (error) {
            throw new common_1.BadRequestException('Erreur lors de l\'envoi du code: ' + error.message);
        }
        return { message: 'Le code OTP a été envoyé à votre email' };
    }
    async verifyOtpAndResetPassword(email, token, newPassword) {
        const { data, error: verifyError } = await this.supabaseService.client.auth.verifyOtp({
            email,
            token,
            type: 'recovery',
        });
        if (verifyError || !data.user) {
            throw new common_1.UnauthorizedException('Code OTP invalide ou expiré');
        }
        const { error: updateError } = await this.supabaseService.client.auth.updateUser({
            password: newPassword
        });
        if (updateError) {
            throw new common_1.BadRequestException('Erreur lors de la mise à jour: ' + updateError.message);
        }
        return { message: 'Mot de passe réinitialisé avec succès' };
    }
    async logoutStudent() {
        const { error } = await this.supabaseService.client.auth.signOut();
        if (error)
            throw new common_1.UnauthorizedException('Erreur lors de la déconnexion');
        return { message: 'Déconnexion réussie' };
    }
    async syncStudentsToAuth() {
        const students = await this.prisma.etudiant.findMany();
        const results = [];
        for (const student of students) {
            const email = `${student.n_inscription_rand}@esi-sba.dz`;
            const password = student.n_inscription_rand;
            const { data, error } = await this.supabaseService.client.auth.admin.createUser({
                email: email,
                password: password,
                email_confirm: true,
                user_metadata: {
                    nom: student.nom,
                    prenom: student.prenom,
                    n_inscription: student.n_inscription_rand
                }
            });
            if (error) {
                results.push({ email, status: 'Error', message: error.message });
            }
            else {
                results.push({ email, status: 'Success', userId: data.user.id });
            }
        }
        return results;
    }
    async onModuleInit() {
        console.log('🔄 Application started: Syncing students to Supabase...');
        try {
            await this.syncStudentsToAuth();
            console.log('✅ Auto-sync completed successfully.');
        }
        catch (error) {
            console.error('❌ Auto-sync failed on startup:', error.message);
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [supabase_service_1.SupabaseService])
], AuthService);
//# sourceMappingURL=auth.service.js.map