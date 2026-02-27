import { SupabaseService } from './auth/supabase/supabase.service';
import { AuthCredentialsDto, ResetPasswordDto } from './dto/create-auth.dto';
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
    verifyResetOtp(email: string, token: string): Promise<{
        user: import("@supabase/auth-js").User | null;
        session: import("@supabase/auth-js").Session | null;
    } | {
        user: null;
        session: null;
    }>;
    logoutStudent(): Promise<{
        message: string;
    }>;
    syncStudentsToAuth(): Promise<any[]>;
    resetPassword(resetDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
}
