import { AbsenceService } from './absence.service';
import { ModifierAppelDto } from './dto/create-absence.dto';

export declare class AbsenceController {
    private readonly absenceService;
    constructor(absenceService: AbsenceService);
    getAccueil(req: any): Promise<{
        etudiant: {
            nom: string;
            prenom: string;
            groupe: number;
            specialite: string;
        };
        date_aujourdhui: string;
        taux_absence_par_module: {
            matiere: string;
            total_absences: number;
            absences_justifiees: number;
            taux_total: number;
            taux_justifie: number;
        }[];
    }>;
    getNiveaux(req: any): Promise<string[]>;
    getGroupes(niveau: string, specialite?: string): Promise<number[]>;
    getMatieres(niveau: string, specialite: string, groupe: string, req: any): Promise<{
        id: number;
        nom_matiere: string;
    }[]>;
    getEtudiants(niveau: string, specialite: string, groupe: string): Promise<{
        auth_id: string;
        nom: string;
        prenom: string;
        situation: string;
        groupe: number;
        specialite: string;
    }[]>;
    getListe(niveau: string, specialite: string, groupe: number, matiereId: string): Promise<{
        nomComplet: string;
        authId: string;
        totalAbsences: number;
        absencesJustifiees: number;
        absencesNonJustifiees: number;
    }[]>;
    handleAppel(body: any, req: any): Promise<{
        id: number;
        authId: string[];
        dateAbsence: Date;
        situation: string;
        groupe: number;
        specialite: string | null;
        absences: string[];
        dateAbsence: Date;
        presences: string[];
        matiereId: number;
        profAuthId: string;
    }>;
    getListePourModification(matiereId: string, date: string, niveau: string, specialite: string, groupe: string): Promise<{
        authId: string;
        nomComplet: string;
        status: string;
    }[]>;
    handleModifierAppel(body: ModifierAppelDto): Promise<{
        id: number;
        situation: string;
        groupe: number;
        specialite: string | null;
        absences: string[];
        dateAbsence: Date;
        presences: string[];
        matiereId: number;
        profAuthId: string;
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
