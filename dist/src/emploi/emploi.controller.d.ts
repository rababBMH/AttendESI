import { EmploiService } from './emploi.service';
export declare class EmploiController {
    private readonly emploiService;
    constructor(emploiService: EmploiService);
    getMySchedule(req: any): Promise<{
        jour: string;
        seances: any[];
    }[]>;
    getMyExams(req: any): Promise<{
        date: string;
        examens: any[];
    }[]>;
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
