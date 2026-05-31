import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
export declare class NotificationsService {
    private prisma;
    private supabase;
    constructor(prisma: PrismaService, supabase: SupabaseService);
    getSenderName(authId: string): Promise<string>;
    getHistory(studentAuthId: string): Promise<{
        id: number;
        title: string;
        content: string;
        from: string;
        auth_sender: string;
        targetStudentId: string[];
        targetGroup: number[];
        targetSituation: string | null;
        isGlobal: boolean;
        createdAt: Date;
    }[]>;
    getProfessorNotifications(profAuthId: string): Promise<{
        id: number;
        title: string;
        content: string;
        sender: string;
        date: Date;
    }[]>;
    getScolariteNotifications(ScolariteAuthId: string): Promise<{
        id: number;
        title: string;
        content: string;
        sender: string;
        date: Date;
    }[]>;
}
