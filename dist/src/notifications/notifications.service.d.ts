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
        from: string;
        auth_sender: string;
        targetStudentId: string | null;
        targetGroup: number | null;
        targetSituation: string | null;
        isGlobal: boolean;
        createdAt: Date;
    }[]>;
    getNotificationHistory(prof_id: string): Promise<{
        received: {
            title: string;
            id: number;
            content: string;
            from: string;
            auth_sender: string;
            targetStudentId: string | null;
            targetGroup: number | null;
            targetSituation: string | null;
            isGlobal: boolean;
            createdAt: Date;
        }[];
        sent: {
            title: string;
            id: number;
            content: string;
            from: string;
            auth_sender: string;
            targetStudentId: string | null;
            targetGroup: number | null;
            targetSituation: string | null;
            isGlobal: boolean;
            createdAt: Date;
        }[];
    }>;
}
