import { AuthService } from './auth.service';
import { AuthCredentialsDto, RefreshTokenDto, ResetPasswordDto, SendOtpDto, UpdateFcmTokenDto, VerifyOtpDto } from './dto/create-auth.dto';
import { UpdatePasswordDto } from '../auth-prof/dto/create-auth-prof.dto';
import { EnseignantService } from '../auth-prof/auth-prof.service';
export declare class AuthController {
    private readonly authService;
    private readonly enseignantService;
    constructor(authService: AuthService, enseignantService: EnseignantService);
    findAll(AuthCredentialsDto: AuthCredentialsDto): Promise<{
        message: string;
        role: string;
        access_token: string;
        refresh_token: string;
        expires_in: number;
        user: {
            niveau: string;
            specialite: string;
            group: number;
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
    }>;
    refresh(refreshTokenDto: RefreshTokenDto): Promise<{
        access_token: string;
        refresh_token: string;
        expires_in: number;
        role: string;
        user: import("@supabase/auth-js").User;
    }>;
    logOut(): Promise<{
        message: string;
    }>;
    sync(): Promise<any[]>;
    sendOtp(sendOtpDto: SendOtpDto): Promise<{
        message: string;
    }>;
    verifyOtp(verifyOtpDto: VerifyOtpDto): Promise<{
        message: string;
        access_token: string;
    }>;
    resetPassword(resetDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    updatePassword(req: any, body: UpdatePasswordDto): Promise<{
        message: string;
    }>;
    updateToken(req: any, updateFcmTokenDto: UpdateFcmTokenDto): Promise<{
        id: number;
        email: string;
        auth_id: string | null;
        role: string;
        nom: string;
        prenom: string;
        etablissement: string;
        situation: string;
        groupe: number;
        section: string;
        specialite: string | null;
        willaya_naiss: string;
        commune: string;
        date_naissance: Date;
        maladeCr: boolean;
        matricule: string;
        fcmToken: string | null;
    }>;
}
