import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
export declare class EmploiService {
    private prisma;
    private supabase;
    constructor(prisma: PrismaService, supabase: SupabaseService);
    importFromExcel(file: Express.Multer.File): Promise<import(".prisma/client").Prisma.BatchPayload>;
    private mapDayToNumber;
    getStudentSchedule(studentId: string): Promise<{
        id: number;
        jour: number;
        heureDebut: Date;
        heureFin: Date;
        salle: string;
        typeSeance: string;
        nomMatiere: string;
        nomProfesseur: string;
    }[]>;
    private parseTime;
    private convertTimeToDate;
    importExamsFromExcel(file: Express.Multer.File): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getStudentExams(studentId: string): Promise<{
        id: number;
        jour: string;
        date: Date;
        heureDebut: Date;
        heureFin: Date;
        salle: string;
        type: string;
        nomMatiere: string;
    }[]>;
    getStudentExamsRemplacement(studentId: string): Promise<{
        id: number;
        jour: string;
        date: Date;
        heureDebut: Date;
        heureFin: Date;
        salle: string;
        type: string;
        nomMatiere: string;
    }[]>;
    getProfessorSchedule(authId: string): Promise<{
        id: number;
        jourNom: string;
        jourIndex: number;
        heureDebut: Date;
        heureFin: Date;
        salle: string;
        typeSeance: string;
        situation: string;
        specialite: string;
        nomMatiere: string;
        nomCompletProf: string;
    }[]>;
}
