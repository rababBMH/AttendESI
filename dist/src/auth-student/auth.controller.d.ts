import { AuthService } from './auth.service';
import { AuthCredentialsDto, RefreshTokenDto, ResetPasswordDto, SendOtpDto, VerifyOtpDto } from './dto/create-auth.dto';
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
        user: import("@supabase/auth-js").User;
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
}
