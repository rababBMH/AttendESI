import { CreateAuthProfDto } from './dto/create-auth-prof.dto';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { AuthService } from '../auth-student/auth.service';
import { ResetPasswordDto } from './dto/create-auth-prof.dto';
import { SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';
export declare class EnseignantService {
    private prisma;
    private supabase;
    private authService;
    constructor(prisma: PrismaService, supabase: SupabaseService, authService: AuthService);
    loginProf(loginDto: CreateAuthProfDto): Promise<{
        access_token: string;
        refresh_token: string;
        role: string;
        user: import("@supabase/auth-js").User;
    }>;
    sendOtp(SendOtpDto: SendOtpDto): Promise<{
        message: string;
    }>;
    logoutProf(): Promise<{
        message: string;
    }>;
    refreshToken(refreshToken: string): Promise<{
        access_token: string;
        refresh_token: string;
        expires_in: number;
        role: string;
        user: import("@supabase/auth-js").User;
    }>;
    syncProfToAuth(): Promise<any[]>;
    verifyResetOtp(verifyOtpDto: VerifyOtpDto): Promise<{
        message: string;
        access_token: string;
    }>;
    resetPassword(resetDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    updatePassword(email: string, currentPass: string, newPass: string): Promise<{
        message: string;
    }>;
}
