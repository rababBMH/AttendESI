import { AbsenceService } from './absence.service';
import { GenererQrDto, ModifierAppelDto, ScannerQrDto } from './dto/create-absence.dto';
import type { Response } from 'express';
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
            matiereId: number;
            matiere: string;
            total_absences: number;
            absences_justifiees: number;
            taux_total: number;
            taux_justifie: number;
            is_exclus: boolean;
            status_exclusion: string;
        }[];
    }>;
    getNiveaux(req: any): Promise<string[]>;
    getSpecs(req: any): Promise<string[]>;
    getGroupes(niveau: string, req: any, specialite?: string): Promise<number[]>;
    getMatieres(niveau: string, specialite: string, groupe: string, req: any): Promise<{
        id: number;
        nom_matiere: string;
    }[]>;
    getEtudiants(niveau: string, specialite: string, groupe: string, matiereId: number, req: any): Promise<{
        groupe: number;
        specialite: string;
        auth_id: string;
        nom: string;
        prenom: string;
        situation: string;
        matricule: string;
    }[]>;
    getListe(niveau: string, specialite: string, groupe: number, matiereId: string): Promise<{
        nomComplet: string;
        authId: string;
        matricule: string;
        maladeCr: boolean;
        totalAbsences: number;
        totalPresences: number;
        absencesJustifiees: number;
        absencesNonJustifiees: number;
    }[]>;
    handleAppel(body: any, req: any): Promise<{
        matiereId: number;
        dateAbsence: Date;
        groupe: number;
        absences: string[];
        specialite: string | null;
        heureDebut: string;
        profLat: number | null;
        profLng: number | null;
        id: number;
        situation: string;
        presences: string[];
        profAuthId: string;
        typeSeance: string;
    }>;
    getListePourModification(matiereId: string, date: string, niveau: string, specialite: string, groupe: string, heureDebut: string): Promise<{
        authId: string;
        nomComplet: string;
        status: string;
        matricule: string;
    }[]>;
    handleModifierAppel(body: ModifierAppelDto): Promise<{
        matiereId: number;
        dateAbsence: Date;
        groupe: number;
        absences: string[];
        specialite: string | null;
        heureDebut: string;
        profLat: number | null;
        profLng: number | null;
        id: number;
        situation: string;
        presences: string[];
        profAuthId: string;
        typeSeance: string;
    }>;
    downloadExcel(niveau: string, specialite: string, groupe: number, matiereId: number, res: Response): Promise<void>;
    genererSessionQR(dto: GenererQrDto, req: any): Promise<{
        message: string;
        seanceId: number;
    }>;
    scannerQR(dto: ScannerQrDto, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
    getAssiduiteAlerts(req: any): Promise<{
        alerts: any[];
    }>;
}
