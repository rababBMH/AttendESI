import { AuthAdminService } from './auth-admin.service';
import { CreateAuthAdminDto, ResetPasswordDto } from './dto/create-auth-admin.dto';
export declare class AuthAdminController {
    private readonly authAdminService;
    constructor(authAdminService: AuthAdminService);
    logIn(authCredentialsDto: CreateAuthAdminDto): Promise<{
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
