import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
export declare class NotificationsService {
    private prisma;
    private supabase;
    constructor(prisma: PrismaService, supabase: SupabaseService);
    getSenderName(authId: string): Promise<string>;
    getHistory(studentAuthId: string): Promise<{
        title: string;
        id: number;
        content: string;
        createdAt: Date;
        from: string;
        auth_sender: string;
        targetStudentId: string[];
        targetGroup: number[];
        targetSituation: string | null;
        isGlobal: boolean;
    }[]>;
    getProfessorNotifications(profAuthId: string): Promise<{
        id: number;
        title: string;
        content: string;
        sender: string;
        date: Date;
    }[]>;
}
