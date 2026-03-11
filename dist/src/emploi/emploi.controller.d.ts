import { EmploiService } from './emploi.service';
export declare class EmploiController {
    private readonly emploiService;
    constructor(emploiService: EmploiService);
    uploadFile(file: Express.Multer.File): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getMySchedule(req: any): Promise<{
        id: number;
        jour: number;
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
