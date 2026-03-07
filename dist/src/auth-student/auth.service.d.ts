import { SupabaseService } from './auth/supabase/supabase.service';
import { AuthCredentialsDto, ResetPasswordDto, VerifyOtpDto } from './dto/create-auth.dto';
import { PrismaService } from '../prisma.service';
export declare class AuthService {
    private readonly supabaseService;
    private readonly prisma;
    constructor(supabaseService: SupabaseService, prisma: PrismaService);
    loginStudent(authCredentialsDto: AuthCredentialsDto): Promise<{
        message: string;
        role: string;
        access_token: string;
        refresh_token: string;
        expires_in: number;
        user: import("@supabase/auth-js").User;
    }>;
    refreshToken(refreshToken: string): Promise<{
        access_token: string;
        refresh_token: string;
        expires_in: number;
        role: string;
        user: import("@supabase/auth-js").User;
    }>;
    sendOtp(email: string): Promise<{
        message: string;
    }>;
    logoutStudent(): Promise<{
        message: string;
    }>;
    syncStudentsToAuth(): Promise<any[]>;
    verifyResetOtp(verifyOtpDto: VerifyOtpDto): Promise<{
        message: string;
        access_token: string;
    }>;
    resetPassword(resetDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
}
