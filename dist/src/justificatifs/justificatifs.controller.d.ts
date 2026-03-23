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
        matiereIds: number[];
        dateAbsenceDebut: Date;
        dateAbsenceFin: Date;
        typeJustification: string;
        raison: string;
        fileUrl: string;
        status: string;
        studentAuthId: string;
        commentaire: string;
        createdAt: Date;
        id: number;
    }>;
    update(id: string, dto: UpdateJustificatifDto, file: Express.Multer.File, req: any): Promise<{
        matiereIds: number[];
        dateAbsenceDebut: Date;
        dateAbsenceFin: Date;
        typeJustification: string;
        raison: string;
        fileUrl: string;
        status: string;
        studentAuthId: string;
        commentaire: string;
        createdAt: Date;
        id: number;
    }>;
    remove(id: string, req: any): Promise<{
        matiereIds: number[];
        dateAbsenceDebut: Date;
        dateAbsenceFin: Date;
        typeJustification: string;
        raison: string;
        fileUrl: string;
        status: string;
        studentAuthId: string;
        commentaire: string;
        createdAt: Date;
        id: number;
    }>;
    getMyJustificatifs(req: any): Promise<{
        dateAbsenceDebut: Date;
        dateAbsenceFin: Date;
        typeJustification: string;
        raison: string;
        status: string;
        commentaire: string;
        createdAt: Date;
        id: number;
    }[]>;
    getModulesBySituation(req: any): Promise<{
        id: number;
        nom_matiere: string;
        coefficient: number;
        situation: string;
        nombre_exclus: number;
        professors_auth_ids: string[];
        specialite: string[];
    }[]>;
}
