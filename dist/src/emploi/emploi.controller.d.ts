import { EmploiService } from './emploi.service';
export declare class EmploiController {
    private readonly emploiService;
    constructor(emploiService: EmploiService);
    uploadFile(file: Express.Multer.File): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getMySchedule(req: any): Promise<{
        id: number;
        jour: string;
        heureDebut: Date;
        heureFin: Date;
        salle: string;
        typeSeance: string;
        nomMatiere: string;
        nomProfesseur: string;
    }[]>;
    uploadExams(file: Express.Multer.File): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getMyExams(req: any): Promise<{
        id: number;
        jour: string;
        date: Date;
        heureDebut: Date;
        heureFin: Date;
        salle: string;
        type: string;
        nomMatiere: string;
    }[]>;
    uploadExamsRemplacement(file: Express.Multer.File): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getMyExamsRemplacement(req: any): Promise<{
        id: number;
        jour: string;
        date: Date;
        heureDebut: Date;
        heureFin: Date;
        salle: string;
        type: string;
        nomMatiere: string;
    }[]>;
    getProfessorSchedule(req: any): Promise<{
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
    getAllPlanning(req: any): Promise<{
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
    getPlanning(req: any, niveau?: string, type?: 'emploi_du_temps' | 'examen'): Promise<{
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
