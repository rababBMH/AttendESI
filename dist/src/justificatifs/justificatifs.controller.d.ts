import { SupabaseServiceJ, JustificatifsService } from './justificatifs.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
export declare class JustificatifsController {
    private readonly supabaseService;
    private readonly supabaseServiceJ;
    private readonly justificatifsService;
    constructor(supabaseService: SupabaseService, supabaseServiceJ: SupabaseServiceJ, justificatifsService: JustificatifsService);
    uploadJustificatif(file: Express.Multer.File, body: any, req: any): Promise<{
        id: number;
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
        testId: number | null;
    }>;
    update(id: string, dto: any, file: Express.Multer.File, req: any): Promise<{
        id: number;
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
        testId: number | null;
    }>;
    remove(id: string, req: any): Promise<{
        id: number;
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
        testId: number | null;
    }>;
    getMyJustificatifs(req: any): Promise<{
        id: number;
        dateAbsenceDebut: Date;
        dateAbsenceFin: Date;
        typeJustification: string;
        raison: string;
        status: string;
        createdAt: Date;
        commentaire: string;
        fileUrl: string;
        detailsMatieres: {
            id: number;
            nom: string;
        }[];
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
