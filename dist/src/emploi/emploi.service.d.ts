import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
export declare class EmploiService {
    private prisma;
    private supabase;
    constructor(prisma: PrismaService, supabase: SupabaseService);
    importFromExcel(file: Express.Multer.File): Promise<import(".prisma/client").Prisma.BatchPayload>;
    private mapDayToNumber;
    getStudentSchedule(studentId: string): Promise<{
        jour: string;
        seances: any[];
    }[]>;
    private parseTime;
    private convertTimeToDate;
    importExamsFromExcel(file: Express.Multer.File): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getStudentExams(studentId: string): Promise<{
        date: string;
        examens: any[];
    }[]>;
    getStudentExamsRemplacement(studentId: string): Promise<{
        date: string;
        remplacements: any[];
    }[]>;
    getProfessorSchedule(authId: string): Promise<{
        jour: string;
        seances: any;
        nomCompletProf: string;
    }[]>;
    getProfessorExams(authId: string): Promise<{
        date: string;
        activites: any;
    }[]>;
    getProfessorRemplacements(authId: string): Promise<{
        date: string;
        activites: any;
    }[]>;
    private formatAndGroupActivities;
}
