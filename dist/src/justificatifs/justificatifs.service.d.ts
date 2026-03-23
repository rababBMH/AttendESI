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
    updateJustificatif(id: number, dto: any, authId: string, fileUrl: string): Promise<{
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
    deleteJustificatif(id: number, authId: string): Promise<{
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
    findByStudent(authId: string): Promise<{
        matiere: string;
        id: number;
        dateAbsence: Date;
        typeJustification: string;
        raison: string;
        status: string;
        createdAt: Date;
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
}
