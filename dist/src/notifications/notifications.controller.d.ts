import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    findAll(req: any): Promise<{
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
    findAllForProf(req: any): Promise<{
        id: number;
        title: string;
        content: string;
        sender: string;
        date: Date;
    }[]>;
    findAllForScolarite(req: any): Promise<{
        id: number;
        title: string;
        content: string;
        sender: string;
        date: Date;
    }[]>;
}
