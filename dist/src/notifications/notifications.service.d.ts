import { CreateNotificationDto } from './dto/create-notification.dto';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
export declare class NotificationsService {
    private prisma;
    private supabase;
    constructor(prisma: PrismaService, supabase: SupabaseService);
    getSenderName(authId: string): Promise<string>;
    sendNotification(dto: CreateNotificationDto, authId: string): Promise<{
        title: string;
        id: number;
        content: string;
        from: string;
        targetStudentId: string | null;
        targetGroup: number | null;
        targetSituation: string | null;
        isGlobal: boolean;
        createdAt: Date;
    }>;
    getHistory(studentAuthId: string): Promise<{
        title: string;
        id: number;
        content: string;
        from: string;
        targetStudentId: string | null;
        targetGroup: number | null;
        targetSituation: string | null;
        isGlobal: boolean;
        createdAt: Date;
    }[]>;
}
