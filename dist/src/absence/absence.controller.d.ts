import { AbsenceService } from './absence.service';
import { CreateAbsenceDto, MarquerAbsencesBody } from './dto/create-absence.dto';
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
    getNiveaux(): Promise<string[]>;
    getGroupes(niveau: string): Promise<number[]>;
    getMatieres(groupe: number): Promise<{
        id: number;
        nom_matiere: string;
    }[]>;
    getEtudiants(groupe: number): Promise<{
        id: number;
        auth_id: string;
        nom: string;
        prenom: string;
        groupe: number;
        specialite: string;
    }[]>;
    getListe(groupe: number, matiereId: number): Promise<{
        id: number;
        nom: string;
        prenom: string;
        auth_id: string;
        total_absences: number;
        absences_justifiees: number;
    }[]>;
    marquer(body: MarquerAbsencesBody): Promise<{
        message: string;
        absences: {
            id: number;
            authId: string;
            dateAbsence: Date;
            matiereId: number;
        }[];
    }>;
    modifier(id: number, dto: Partial<CreateAbsenceDto>): Promise<{
        id: number;
        authId: string;
        dateAbsence: Date;
        matiereId: number;
    }>;
}
