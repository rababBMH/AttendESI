import { ContacterAdminService } from './contacter-admin.service';
import { CreateContacterAdminDto } from './dto/create-contacter-admin.dto';
export declare class ContacterAdminController {
    private readonly contacterAdminService;
    constructor(contacterAdminService: ContacterAdminService);
    sendToAdmin(dto: CreateContacterAdminDto, req: any): Promise<{
        sujet: string;
        description: string;
        senderName: string;
        authId: string;
        createdAt: Date;
        id: number;
    }>;
}
