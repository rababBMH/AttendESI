import { CreateAuthServiceDeScolariteDto } from './dto/create-auth-service_de_scolarite.dto';
import { EnseignantService } from '../auth-prof/auth-prof.service';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { AuthService } from '../auth-student/auth.service';
import { ResetPasswordDto } from './dto/create-auth-service_de_scolarite.dto';
import { SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';
export declare class AuthServiceDeScolariteService {
    private readonly enseignantService;
    private prisma;
    private supabase;
    private authService;
    supabaseService: any;
    constructor(enseignantService: EnseignantService, prisma: PrismaService, supabase: SupabaseService, authService: AuthService);
    loginScolarite(loginDto: CreateAuthServiceDeScolariteDto): Promise<{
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
    sendOTP(sendOtpDto: SendOtpDto): Promise<{
        message: string;
    }>;
    verifyOTP(verifyOtpDto: VerifyOtpDto): Promise<{
        user: import("@supabase/auth-js").User | null;
        session: import("@supabase/auth-js").Session | null;
    } | {
        user: null;
        session: null;
    }>;
    logOut(): Promise<{
        message: string;
    }>;
    sync(): Promise<any[]>;
    resetPassword(ResetPasswordDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
}
