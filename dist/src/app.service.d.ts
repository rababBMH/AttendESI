import { OnModuleInit } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { SupabaseService } from './auth-student/auth/supabase/supabase.service';
export declare class AppService implements OnModuleInit {
    private readonly prisma;
    private readonly supabase;
    constructor(prisma: PrismaService, supabase: SupabaseService);
    onModuleInit(): Promise<void>;
    private isValidUUID;
    syncAll(): Promise<void>;
    private syncTable;
}
