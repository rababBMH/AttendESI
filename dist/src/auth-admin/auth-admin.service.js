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
exports.AuthAdminService = void 0;
const common_1 = require("@nestjs/common");
const auth_prof_service_1 = require("../auth-prof/auth-prof.service");
const prisma_service_1 = require("../prisma.service");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
let AuthAdminService = class AuthAdminService {
    enseignantService;
    prisma;
    supabase;
    supabaseService;
    constructor(enseignantService, prisma, supabase) {
        this.enseignantService = enseignantService;
        this.prisma = prisma;
        this.supabase = supabase;
    }
    async onModuleInit() {
        console.log('🔄 Application started: Syncing admins...');
        try {
            await this.sync();
        }
        catch (e) {
            console.error('❌ Auto-sync failed:', e);
        }
    }
    async loginAdmin(loginDto) {
        const admin = await this.prisma.admin.findUnique({
            where: { email: loginDto.email }
        });
        if (!admin)
            throw new common_1.ForbiddenException('Access denied: Unauthorized Admin');
        const { data, error } = await this.supabaseService.client.auth.signInWithPassword({
            email: loginDto.email,
            password: loginDto.password,
        });
        if (error)
            throw new common_1.UnauthorizedException('Invalid credentials');
        return {
            role: 'admin',
            user: { ...data.user, info: admin },
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token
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
            role: 'admin',
            user: data.user,
        };
    }
    async logOut() {
        return this.enseignantService.logoutProf();
    }
    async sendOtp(email) {
        return this.enseignantService.sendOtp(email);
    }
    async verifyOtp(email, otp) {
        return this.enseignantService.verifyOtp(email, otp);
    }
    async resetPassword(resetPasswordDto) {
        return this.enseignantService.resetPassword(resetPasswordDto);
    }
    async sync() {
        const Admins = await this.prisma.admin.findMany();
        console.log(`📊 Found ${Admins.length} admins in local database.`);
        if (Admins.length === 0) {
            console.warn('⚠️ No admins found to sync. Please check your "Admin" table content.');
            return [];
        }
        const results = [];
        for (const Admin of Admins) {
            const email = Admin.email;
            console.log(`🔄 Syncing: ${Admin.nom} ${Admin.prenom}...`);
            const { data, error } = await this.supabase.client.auth.admin.createUser({
                email: email,
                email_confirm: true,
                user_metadata: {
                    nom: Admin.nom,
                    prenom: Admin.prenom,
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
};
exports.AuthAdminService = AuthAdminService;
exports.AuthAdminService = AuthAdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [auth_prof_service_1.EnseignantService, prisma_service_1.PrismaService,
        supabase_service_1.SupabaseService])
], AuthAdminService);
//# sourceMappingURL=auth-admin.service.js.map