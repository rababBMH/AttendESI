import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    create(createDto: CreateNotificationDto, req: any): Promise<{
        title: string;
        content: string;
        from: string;
        targetStudentId: string | null;
        targetGroup: number | null;
        targetSituation: string | null;
        isGlobal: boolean;
        createdAt: Date;
        id: number;
    }>;
    findAll(req: any): Promise<{
        title: string;
        content: string;
        from: string;
        targetStudentId: string | null;
        targetGroup: number | null;
        targetSituation: string | null;
        isGlobal: boolean;
        createdAt: Date;
        id: number;
    }[]>;
}
