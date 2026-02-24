import { OnModuleInit } from '@nestjs/common';
import { SupabaseService } from './auth/supabase/supabase.service';
import { AuthCredentialsDto } from './dto/create-auth.dto';
import { forgotPasswordDto } from './dto/create-auth.dto';
export declare class AuthService implements OnModuleInit {
    private readonly supabaseService;
    private prisma;
    constructor(supabaseService: SupabaseService);
    loginStudent(authCredentialsDto: AuthCredentialsDto): Promise<{
        message: string;
        access_token: string;
        refresh_token: string;
        expires_in: number;
        user: import("@supabase/auth-js").User;
    }>;
    refresh(refreshToken: string): Promise<import("@supabase/auth-js").Session>;
    sendOTP(forgotPasswordDto: forgotPasswordDto): Promise<{
        message: string;
    }>;
    verifyOtpAndResetPassword(email: string, token: string, newPassword: string): Promise<{
        message: string;
    }>;
    logoutStudent(): Promise<{
        message: string;
    }>;
    syncStudentsToAuth(): Promise<any[]>;
    onModuleInit(): Promise<void>;
}
