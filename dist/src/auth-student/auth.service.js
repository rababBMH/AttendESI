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
    async onModuleInit() {
        console.log('🔄 Application started: Syncing students...');
        try {
            await this.syncStudentsToAuth();
        }
        catch (e) {
            console.error('❌ Auto-sync failed:', e);
        }
    }
    async loginStudent(authCredentialsDto) {
        const student = await this.prisma.etudiant.findUnique({
            where: { n_inscription_rand: authCredentialsDto.n_inscription }
        });
        if (!student) {
            throw new common_1.UnauthorizedException('n_inscription est introuvable');
        }
        const { data, error } = await this.supabaseService.client.auth.signInWithPassword({
            email: student.email,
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
            user: data.user,
        };
    }
    async refreshToken(refreshToken) {
        const { data, error } = await this.supabaseService.client.auth.refreshSession({
            refresh_token: refreshToken,
        });
        if (error || !data.session) {
            throw new common_1.UnauthorizedException('Invalid or expired refresh token');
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
        return { message: 'Reset code sent to your email' };
    }
    async verifyResetOtp(email, token) {
        const { data, error } = await this.supabaseService.client.auth.verifyOtp({
            email,
            token,
            type: 'recovery',
        });
        if (error)
            throw new common_1.UnauthorizedException('Code invalid or expired');
        return data;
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
            const email = `${student.n_inscription_rand}@esi-sba.dz`;
            console.log(`🔄 Syncing: ${student.nom} ${student.prenom}...`);
            const { data, error } = await this.supabaseService.client.auth.admin.createUser({
                email: email,
                email_confirm: true,
                user_metadata: {
                    nom: student.nom,
                    prenom: student.prenom,
                    n_inscription: student.n_inscription_rand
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
    async resetPassword(resetDto) {
        const { data, error: verifyError } = await this.supabaseService.client.auth.verifyOtp({
            email: resetDto.email,
            token: resetDto.otp,
            type: 'recovery',
        });
        if (verifyError) {
            console.log('Supabase Error Detailed:', verifyError);
            throw new common_1.UnauthorizedException('Le code est invalide ou a expiré');
        }
        const { error: updateError } = await this.supabaseService.client.auth.updateUser({
            password: resetDto.newPassword,
        });
        if (updateError) {
            throw new common_1.BadRequestException(`Erreur lors de la mise à jour du mot de passe: ${updateError.message}`);
        }
        return { message: 'Réinitialisation du mot de passe réussie' };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [supabase_service_1.SupabaseService, prisma_service_1.PrismaService])
], AuthService);
//# sourceMappingURL=auth.service.js.map