import { EnseignantService } from './auth-prof.service';
import { CreateAuthProfDto, ResetPasswordDto, UpdatePasswordDto } from './dto/create-auth-prof.dto';
import { RefreshTokenDto, SendOtpDto, VerifyOtpDto } from '../auth-student/dto/create-auth.dto';
export declare class AuthProfController {
    private readonly authProfService;
    constructor(authProfService: EnseignantService);
    findAll(AuthCredentialsDto: CreateAuthProfDto): Promise<{
        access_token: string;
        refresh_token: string;
        role: string;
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
    updatePassword(req: any, body: UpdatePasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{
        message: string;
    }>;
}
