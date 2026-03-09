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
        heureDebut: string;
        heureFin: string;
        salle: string;
        typeSeance: string;
        nomMatiere: string;
        nomProfesseur: string;
    }[]>;
}
