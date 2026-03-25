import { AbsenceService } from './absence.service';
import { CreateAbsenceDto } from './dto/create-absence.dto';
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
            matiere: string;
            total_absences: number;
            absences_justifiees: number;
            taux_total: number;
            taux_justifie: number;
            critique: boolean;
        }[];
    }>;
    getNiveaux(req: any): Promise<string[]>;
    getGroupes(niveau: string, specialite?: string): Promise<number[]>;
    getMatieres(niveau: string, specialite: string, groupe: string, req: any): Promise<{
        id: number;
        nom_matiere: string;
    }[]>;
    getEtudiants(niveau: string, specialite: string, groupe: string): Promise<{
        id: number;
        auth_id: string;
        nom: string;
        prenom: string;
        situation: string;
        groupe: number;
        specialite: string;
    }[]>;
    getListe(niveau: string, specialite: string, groupe: string, matiereId: string): Promise<{
        auth_id: string;
        nom_complet: string;
        totalAbsences: number;
        absencesJustifiees: number;
    }[]>;
    marquer(body: any): Promise<{
        message: string;
        count: number;
    }>;
    modifier(id: number, dto: Partial<CreateAbsenceDto>): Promise<{
        id: number;
        authId: string[];
        dateAbsence: Date;
        matiereId: number;
    }>;
    getAbsencesDashboard(req: any): Promise<{
        utilisateur: {
            nom: string;
            prenom: string;
        };
        cycle_responsable: string;
        niveaux_autorises: string[];
        niveaux_superieur: string[];
        niveaux_preparatoire: string[];
        absences_aujourdhui: number;
        variation_hier: string;
        taux_absence_global: string;
        variation_mois: string;
        justificatifs_en_attente: number;
        cycle_superieur: {
            niveaux: string[];
            nb_etudiants: number;
            total_absences: number;
            absences_aujourdhui: number;
            taux_absence: string;
            justificatifs_valides: number;
            justificatifs_en_attente: number;
            detail_par_niveau: any[];
        };
        cycle_preparatoire: {
            niveaux: string[];
            nb_etudiants: number;
            total_absences: number;
            absences_aujourdhui: number;
            taux_absence: string;
            justificatifs_valides: number;
            justificatifs_en_attente: number;
            detail_par_niveau: any[];
        };
    }>;
    getGraphiqueAbsences(req: any, niveau?: string): Promise<{
        niveau_filtre: string;
        niveaux_disponibles: string[];
        total_absences: number;
        graphique_absences: {
            matiere: string;
            count: number;
            pourcentage: string;
        }[];
    }>;
}
