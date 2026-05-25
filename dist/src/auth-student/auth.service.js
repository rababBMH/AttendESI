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
const prisma_service_1 = require("../prisma.service");
let AuthService = class AuthService {
    supabaseService;
    prisma;
    constructor(supabaseService, prisma) {
        this.supabaseService = supabaseService;
        this.prisma = prisma;
    }
    async loginStudent(authCredentialsDto) {
        const student = await this.prisma.etudiant.findUnique({
            where: { email: authCredentialsDto.email }
        });
        if (!student) {
            throw new common_1.UnauthorizedException('email est introuvable');
        }
        const { data, error } = await this.supabaseService.client.auth.signInWithPassword({
            email: authCredentialsDto.email,
            password: authCredentialsDto.password,
        });
        if (error) {
            throw new common_1.UnauthorizedException('L\'email ou le mot de passe est incorrect');
        }
        return {
            message: "connexion réussie",
            role: 'student',
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_in: data.session.expires_in,
            user: {
                ...data.user,
                niveau: student.situation,
                specialite: student.specialite || null,
                group: student.groupe
            },
        };
    }
    async refreshToken(refreshToken) {
        const { data, error } = await this.supabaseService.client.auth.refreshSession({
            refresh_token: refreshToken,
        });
        if (error || !data.session) {
            throw new common_1.UnauthorizedException('Le jeton de rafraîchissement est invalide ou expiré');
        }
        return {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_in: data.session.expires_in,
            role: 'student',
            user: data.user,
        };
    }
    async sendOtp(email) {
        const { data, error } = await this.supabaseService.client.auth.resetPasswordForEmail(email);
        if (error)
            throw new common_1.BadRequestException(error.message);
        return { message: 'Un code de réinitialisation a été envoyé à votre adresse e-mail' };
    }
    async logoutStudent() {
        const { error } = await this.supabaseService.client.auth.signOut();
        if (error)
            throw new common_1.UnauthorizedException('Erreur lors de la déconnexion');
        return { message: 'Déconnexion réussie' };
    }
    async syncStudentsToAuth() {
        const students = await this.prisma.etudiant.findMany();
        console.log(`📊 Found ${students.length} students in local database.`);
        if (students.length === 0) {
            console.warn('⚠️ No students found to sync. Please check your "etudiant" table content.');
            return [];
        }
        const results = [];
        for (const student of students) {
            const email = student.email;
            console.log(`🔄 Syncing: ${student.nom} ${student.prenom}...`);
            const { data, error } = await this.supabaseService.client.auth.admin.createUser({
                email: email,
                email_confirm: true,
                user_metadata: {
                    nom: student.nom,
                    prenom: student.prenom,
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
        const { data, error } = await this.supabaseService.client.auth.verifyOtp({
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
        const { error: updateError } = await this.supabaseService.client.auth.updateUser({
            password: resetDto.newPassword,
        });
        if (updateError) {
            throw new common_1.BadRequestException(`Erreur lors de la mise à jour: ${updateError.message}`);
        }
        return { message: 'Réinitialisation du mot de passe réussie' };
    }
    async updateFcmToken(studentAuthId, fcmToken) {
        return await this.prisma.etudiant.update({
            where: { auth_id: studentAuthId },
            data: { fcmToken: fcmToken },
        });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [supabase_service_1.SupabaseService, prisma_service_1.PrismaService])
], AuthService);
//# sourceMappingURL=auth.service.js.map