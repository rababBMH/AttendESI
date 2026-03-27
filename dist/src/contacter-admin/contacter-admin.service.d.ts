import { CreateContacterAdminDto } from './dto/create-contacter-admin.dto';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
export declare class ContacterAdminService {
    private prisma;
    private supabase;
    constructor(prisma: PrismaService, supabase: SupabaseService);
    createRequest(dto: CreateContacterAdminDto, authId: string): Promise<{
        role: string;
        id: number;
        description: string;
        createdAt: Date;
        sujet: string;
        senderName: string;
        authId: string;
        fileUrls: string[];
    }>;
    createProfRequest(dto: CreateContacterAdminDto, authId: string): Promise<{
        role: string;
        id: number;
        description: string;
        createdAt: Date;
        sujet: string;
        senderName: string;
        authId: string;
        fileUrls: string[];
    }>;
}
