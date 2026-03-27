import { ContacterAdminService } from './contacter-admin.service';
import { CreateContacterAdminDto } from './dto/create-contacter-admin.dto';
export declare class ContacterAdminController {
    private readonly contacterAdminService;
    constructor(contacterAdminService: ContacterAdminService);
    sendToAdmin(dto: CreateContacterAdminDto, req: any): Promise<{
        id: number;
        role: string;
        description: string;
        createdAt: Date;
        sujet: string;
        fileUrls: string[];
        senderName: string;
        authId: string;
    }>;
    sendToProfAdmin(dto: CreateContacterAdminDto, req: any): Promise<{
        id: number;
        role: string;
        description: string;
        createdAt: Date;
        sujet: string;
        fileUrls: string[];
        senderName: string;
        authId: string;
    }>;
}
