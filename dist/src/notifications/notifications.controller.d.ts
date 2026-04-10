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
        targetStudentId: string[];
        targetGroup: number[];
        targetSituation: string | null;
        isGlobal: boolean;
    }[]>;
    findAllForProf(req: any): Promise<{
        id: number;
        title: string;
        content: string;
        sender: string;
        date: Date;
    }[]>;
}
