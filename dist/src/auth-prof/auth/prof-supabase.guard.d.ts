import { CanActivate, ExecutionContext } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { SupabaseService } from '../../auth-student/auth/supabase/supabase.service';
export declare class SupabaseProfGuard implements CanActivate {
    private readonly supabaseService;
    private readonly prisma;
    constructor(supabaseService: SupabaseService, prisma: PrismaService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
