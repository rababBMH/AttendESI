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
    updateJustificatif(id: number, dto: any, authId: string, fileUrl: string): Promise<{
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
    deleteJustificatif(id: number, authId: string): Promise<{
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
        nom_matiere: string;
        coefficient: number;
        situation: string;
        nombre_exclus: number;
        professors_auth_ids: string[];
        specialite: string[];
    }[]>;
}
