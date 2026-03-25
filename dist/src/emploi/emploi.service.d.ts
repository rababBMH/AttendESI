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
        jour: string;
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
        jourNom: any;
        jourIndex: string;
        heureDebut: Date;
        heureFin: Date;
        salle: string;
        typeSeance: string;
        situation: string;
        specialite: string;
        nomMatiere: string;
        nomCompletProf: string;
    }[]>;
    private getNiveauxVisibles;
    private getMatiereIds;
    getAllPlanning(authId: string): Promise<{
        niveaux_affiches: string[];
        emploi_du_temps: {
            jours: string[];
            creneaux: {
                heureDebut: any;
                heureFin: any;
                jours: Record<string, any[]>;
            }[];
        };
        examens: {
            id: number;
            date: Date;
            heureDebut: Date;
            heureFin: Date;
            salle: string;
            type: string;
            matiere: string;
            situation: string;
            specialite: string;
        }[];
    }>;
    getPlanningByNiveau(authId: string, niveau?: string, type?: 'emploi_du_temps' | 'examen'): Promise<{
        niveau_filtre: string;
        niveaux_affiches: string[];
        type: string;
        jours: string[];
        creneaux: {
            heureDebut: any;
            heureFin: any;
            jours: Record<string, any[]>;
        }[];
        examens?: undefined;
    } | {
        niveau_filtre: string;
        niveaux_affiches: string[];
        type: string;
        examens: {
            id: number;
            date: Date;
            heureDebut: Date;
            heureFin: Date;
            salle: string;
            type: string;
            matiere: string;
            situation: string;
            specialite: string;
        }[];
        jours?: undefined;
        creneaux?: undefined;
    }>;
}
