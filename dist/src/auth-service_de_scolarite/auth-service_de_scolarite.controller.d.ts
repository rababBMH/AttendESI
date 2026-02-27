import { AuthServiceDeScolariteService } from './auth-service_de_scolarite.service';
import { CreateAuthServiceDeScolariteDto, ResetPasswordDto } from './dto/create-auth-service_de_scolarite.dto';
export declare class AuthServiceDeScolariteController {
    private readonly authServiceDeScolariteService;
    constructor(authServiceDeScolariteService: AuthServiceDeScolariteService);
    findAll(AuthCredentialsDto: CreateAuthServiceDeScolariteDto): Promise<{
        role: string;
        user: any;
        access_token: any;
        refresh_token: any;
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
