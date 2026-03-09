import { EmploiService } from './emploi.service';
export declare class EmploiController {
    private readonly emploiService;
    constructor(emploiService: EmploiService);
    uploadFile(file: Express.Multer.File): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getMySchedule(req: any): Promise<{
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
