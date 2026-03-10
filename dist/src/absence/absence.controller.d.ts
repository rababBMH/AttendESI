import { AbsenceService } from './absence.service';
export declare class AbsenceController {
    private readonly absenceService;
    constructor(absenceService: AbsenceService);
    getAccueil(req: any): Promise<{
        etudiant: {
            nom: string;
            prenom: string;
            groupe: number;
        };
        date_aujourdhui: string;
        taux_absence_par_module: {
            matiere: any;
            total_absences: number;
            absences_justifiees: number;
            taux_total: number;
            taux_justifie: number;
            critique: boolean;
        }[];
    }>;
}
