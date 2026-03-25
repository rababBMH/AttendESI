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
    constructor(enseignantService: EnseignantService, prisma: PrismaService, supabase: SupabaseService, authService: AuthService);
    loginScolarite(loginDto: CreateAuthServiceDeScolariteDto): Promise<{
        role: string;
        user: {
            info: {
                email: string;
                role: string;
                id: string;
                auth_id: string | null;
                nom: string;
                prenom: string;
                niveaux_autorises: string[];
                cycle_responsable: string | null;
                nom: string;
                prenom: string;
            };
            id: string;
            app_metadata: import("@supabase/auth-js").UserAppMetadata;
            user_metadata: import("@supabase/auth-js").UserMetadata;
            aud: string;
            confirmation_sent_at?: string;
            recovery_sent_at?: string;
            email_change_sent_at?: string;
            new_email?: string;
            new_phone?: string;
            invited_at?: string;
            action_link?: string;
            email?: string;
            phone?: string;
            created_at: string;
            confirmed_at?: string;
            email_confirmed_at?: string;
            phone_confirmed_at?: string;
            last_sign_in_at?: string;
            role?: string;
            updated_at?: string;
            identities?: import("@supabase/auth-js").UserIdentity[];
            is_anonymous?: boolean;
            is_sso_user?: boolean;
            factors?: (import("@supabase/auth-js").Factor<import("@supabase/auth-js").FactorType, "verified"> | import("@supabase/auth-js").Factor<import("@supabase/auth-js").FactorType, "unverified">)[];
            deleted_at?: string;
            banned_until?: string;
        };
        access_token: string;
        refresh_token: string;
    }>;
    refreshToken(refreshToken: string): Promise<{
        access_token: string;
        refresh_token: string;
        expires_in: number;
        role: string;
        user: import("@supabase/auth-js").User;
    }>;
    sendOTP(sendOtpDto: SendOtpDto): Promise<{
        message: string;
    }>;
    logOut(): Promise<{
        message: string;
    }>;
    sync(): Promise<any[]>;
    verifyResetOtp(verifyOtpDto: VerifyOtpDto): Promise<{
        message: string;
        access_token: string;
    }>;
    resetPassword(resetDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
}
