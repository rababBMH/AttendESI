import { PrismaService } from '../prisma.service';
export declare class SupabaseServiceJ {
    private supabase;
    constructor();
    uploadFile(file: Express.Multer.File, bucket: string): Promise<string>;
}
export declare class JustificatifsService {
    private prisma;
    private supabase;
    constructor(prisma: PrismaService);
    uploadFileToStorage(file: Express.Multer.File, bucket: string): Promise<string>;
    submitJustificatif(dto: any, fileUrl: string, authId: string): Promise<{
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
    updateJustificatif(id: number, dto: any, authId: string, fileUrl: string): Promise<{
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
    deleteJustificatif(id: number, authId: string): Promise<{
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
    findByStudent(authId: string): Promise<{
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
    getMatieresBySituation(studentId: string): Promise<{
        id: number;
        situation: string;
        specialite: string[];
        nom_matiere: string;
        coefficient: number;
        nombre_exclus: number;
        professors_auth_ids: string[];
    }[]>;
    private getNiveauxVisibles;
    getGraphiqueJustification(authId: string, typeSeance?: string): Promise<{
        type_seance_filtre: string;
        types_disponibles: string[];
        total_justificatifs: number;
        graphique_justification: {
            justifie: number;
            en_attente: number;
            rejete: number;
            non_justifie: number;
        };
    }>;
    getAllJustificatifs(authId: string, search?: string, date?: string): Promise<any[]>;
    getJustificatifDetails(authId: string, id: number): Promise<{
        id: number;
        etudiant: {
            nom_complet: string;
            email: string;
            niveau: string;
        };
        absence: {
            modules: string[];
            type: string;
            date_absence_debut: Date;
            date_absence_fin: Date;
            date_soumission: Date;
        };
        description: string;
        document_url: string;
        status: string;
        commentaire: string;
    }>;
    validerJustificatif(id: number, commentaire?: string): Promise<{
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
    refuserJustificatif(id: number, commentaire?: string): Promise<{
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
}
