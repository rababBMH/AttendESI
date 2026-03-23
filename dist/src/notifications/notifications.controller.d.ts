import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    findAll(req: any): Promise<{
        title: string;
        id: number;
        content: string;
        createdAt: Date;
        from: string;
        auth_sender: string;
        targetStudentId: string | null;
        targetGroup: number | null;
        targetSituation: string | null;
        isGlobal: boolean;
    }[]>;
}
