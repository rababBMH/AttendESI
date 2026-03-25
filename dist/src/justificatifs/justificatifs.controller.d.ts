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
        commentaire: string | null;
        studentAuthId: string;
        commentaire: string;
        createdAt: Date;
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
        commentaire: string | null;
        studentAuthId: string;
        commentaire: string;
        createdAt: Date;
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
        commentaire: string | null;
        studentAuthId: string;
        commentaire: string;
        createdAt: Date;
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
    getGraphiqueJustification(req: any, typeSeance?: string): Promise<{
        type_seance_filtre: string;
        types_disponibles: string[];
        total_justificatifs: number;
        graphique_justification: {
            justifie: number;
            non_justifie: number;
        };
    }>;
    getAllJustificatifs(req: any, search?: string, date?: string): Promise<any[]>;
    valider(id: number, commentaire?: string): Promise<{
        matiere: string;
        id: number;
        createdAt: Date;
        dateAbsence: Date;
        typeJustification: string;
        raison: string;
        fileUrl: string;
        status: string;
        commentaire: string | null;
        studentAuthId: string;
    }>;
    refuser(id: number, commentaire?: string): Promise<{
        matiere: string;
        id: number;
        createdAt: Date;
        dateAbsence: Date;
        typeJustification: string;
        raison: string;
        fileUrl: string;
        status: string;
        commentaire: string | null;
        studentAuthId: string;
    }>;
    getDetails(req: any, id: number): Promise<{
        id: number;
        etudiant: {
            nom_complet: string;
            email: string;
            niveau: string;
        };
        absence: {
            module: string;
            type: string;
            date_absence: Date;
            date_soumission: Date;
        };
        description: string;
        document_url: string;
        status: string;
        commentaire: string;
    }>;
}
