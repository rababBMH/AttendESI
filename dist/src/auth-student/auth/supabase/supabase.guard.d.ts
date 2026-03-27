import { CanActivate, ExecutionContext } from '@nestjs/common';
import { SupabaseService } from './supabase.service';
import { PrismaService } from '../../../prisma.service';
export declare class SupabaseAuthGuard implements CanActivate {
    private readonly supabaseService;
    private readonly prisma;
    constructor(supabaseService: SupabaseService, prisma: PrismaService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
