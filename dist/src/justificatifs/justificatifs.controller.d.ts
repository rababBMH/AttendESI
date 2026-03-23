import { SupabaseServiceJ, JustificatifsService } from './justificatifs.service';
import { CreateJustificatifDto } from './dto/create-justificatif.dto';
import { UpdateJustificatifDto } from './dto/update-justificatif.dto';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
export declare class JustificatifsController {
    private readonly supabaseService;
    private readonly supabaseServiceJ;
    private readonly justificatifsService;
    constructor(supabaseService: SupabaseService, supabaseServiceJ: SupabaseServiceJ, justificatifsService: JustificatifsService);
    uploadJustificatif(dto: CreateJustificatifDto, file: Express.Multer.File, req: any): Promise<{
        matiere: string;
        id: number;
        dateAbsence: Date;
        typeJustification: string;
        raison: string;
        fileUrl: string;
        status: string;
        studentAuthId: string;
        createdAt: Date;
    }>;
    update(id: string, dto: UpdateJustificatifDto, file: Express.Multer.File, req: any): Promise<{
        matiere: string;
        id: number;
        dateAbsence: Date;
        typeJustification: string;
        raison: string;
        fileUrl: string;
        status: string;
        studentAuthId: string;
        createdAt: Date;
    }>;
    remove(id: string, req: any): Promise<{
        matiere: string;
        id: number;
        dateAbsence: Date;
        typeJustification: string;
        raison: string;
        fileUrl: string;
        status: string;
        studentAuthId: string;
        createdAt: Date;
    }>;
    getMyJustificatifs(req: any): Promise<{
        matiere: string;
        id: number;
        dateAbsence: Date;
        typeJustification: string;
        raison: string;
        status: string;
        createdAt: Date;
    }[]>;
    getModulesBySituation(req: any): Promise<{
        id: number;
        situation: string;
        specialite: string[];
        nom_matiere: string;
        coefficient: number;
        nombre_exclus: number;
        professors_auth_ids: string[];
    }[]>;
}
