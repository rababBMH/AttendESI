import { EmploiService } from './emploi.service';
export declare class EmploiController {
    private readonly emploiService;
    constructor(emploiService: EmploiService);
    uploadFile(file: Express.Multer.File): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getMySchedule(req: any): Promise<{
        jour: string;
        seances: any[];
    }[]>;
    uploadExams(file: Express.Multer.File): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getMyExams(req: any): Promise<{
        date: string;
        examens: any[];
    }[]>;
    uploadExamsRemplacement(file: Express.Multer.File): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getMyExamsRemplacement(req: any): Promise<{
        date: string;
        remplacements: any[];
    }[]>;
    getProfessorSchedule(req: any): Promise<{
        jour: string;
        seances: any;
        nomCompletProf: string;
    }[]>;
    getProfessorExams(req: any): Promise<{
        date: string;
        activites: any;
    }[]>;
    getProfessorRemplacements(req: any): Promise<{
        date: string;
        activites: any;
    }[]>;
}
