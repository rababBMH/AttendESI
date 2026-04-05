import { ContacterAdminService } from './contacter-admin.service';
import { CreateContacterAdminDto } from './dto/create-contacter-admin.dto';
export declare class ContacterAdminController {
    private readonly contacterAdminService;
    constructor(contacterAdminService: ContacterAdminService);
    sendToAdmin(dto: CreateContacterAdminDto, req: any): Promise<{
        role: string;
        user: string;
        description: string;
        id: number;
        createdAt: Date;
        sujet: string;
        senderName: string;
        authId: string;
        fileUrls: string[];
        statut: string;
    }>;
    sendToProfAdmin(dto: CreateContacterAdminDto, req: any): Promise<{
        role: string;
        user: string;
        description: string;
        id: number;
        createdAt: Date;
        sujet: string;
        senderName: string;
        authId: string;
        fileUrls: string[];
        statut: string;
    }>;
}
