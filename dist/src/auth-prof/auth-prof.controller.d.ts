import { EnseignantService } from './auth-prof.service';
import { CreateAuthProfDto, ResetPasswordDto } from './dto/create-auth-prof.dto';
export declare class AuthProfController {
    private readonly authProfService;
    constructor(authProfService: EnseignantService);
    findAll(AuthCredentialsDto: CreateAuthProfDto): Promise<{
        access_token: string;
        refresh_token: string;
        role: string;
        user: import("@supabase/auth-js").User;
    }>;
    logOut(): Promise<{
        message: string;
    }>;
    sync(): Promise<any[]>;
    sendOtp(email: string): Promise<{
        message: string;
    }>;
    verifyOtp(verifyOtpDto: {
        email: string;
        otp: string;
    }): Promise<{
        user: import("@supabase/auth-js").User | null;
        session: import("@supabase/auth-js").Session | null;
    } | {
        user: null;
        session: null;
    }>;
    resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
}
