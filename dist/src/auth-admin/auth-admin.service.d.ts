import { CreateAuthAdminDto } from './dto/create-auth-admin.dto';
import { EnseignantService } from '../auth-prof/auth-prof.service';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { ResetPasswordDto } from './dto/create-auth-admin.dto';
import { SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';
export declare class AuthAdminService {
    private readonly enseignantService;
    private prisma;
    private supabase;
    supabaseService: any;
    constructor(enseignantService: EnseignantService, prisma: PrismaService, supabase: SupabaseService);
    loginAdmin(loginDto: CreateAuthAdminDto): Promise<{
        role: string;
        user: any;
        access_token: any;
        refresh_token: any;
    }>;
    refreshToken(refreshToken: string): Promise<{
        access_token: any;
        refresh_token: any;
        expires_in: any;
        role: string;
        user: any;
    }>;
    logOut(): Promise<{
        message: string;
    }>;
    sendOtp(SendOtpDto: SendOtpDto): Promise<{
        message: string;
    }>;
    verifyOtp(VerifyOtpDto: VerifyOtpDto): Promise<{
        user: import("@supabase/auth-js").User | null;
        session: import("@supabase/auth-js").Session | null;
    } | {
        user: null;
        session: null;
    }>;
    resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    sync(): Promise<any[]>;
}
