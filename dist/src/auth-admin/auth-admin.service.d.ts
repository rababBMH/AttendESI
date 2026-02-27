import { OnModuleInit } from '@nestjs/common';
import { CreateAuthAdminDto } from './dto/create-auth-admin.dto';
import { EnseignantService } from '../auth-prof/auth-prof.service';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { ResetPasswordDto } from './dto/create-auth-admin.dto';
export declare class AuthAdminService implements OnModuleInit {
    private readonly enseignantService;
    private prisma;
    private supabase;
    supabaseService: any;
    constructor(enseignantService: EnseignantService, prisma: PrismaService, supabase: SupabaseService);
    onModuleInit(): Promise<void>;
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
    sendOtp(email: string): Promise<{
        message: string;
    }>;
    verifyOtp(email: string, otp: string): Promise<{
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
