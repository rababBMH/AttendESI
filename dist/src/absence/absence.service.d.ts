import { PrismaService } from '../prisma.service';
import { ModifierAppelDto } from './dto/create-absence.dto';
import { Response } from 'express';
export declare class AbsenceService {
    private prisma;
    constructor(prisma: PrismaService);
    getAccueil(authId: string): Promise<{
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
    getNiveaux(profAuthId: string): Promise<string[]>;
    getOnlyExistingSpecialites(): Promise<string[]>;
    getGroupesByNiveau(niveau: string, profAuthId: string, specialite: string | null): Promise<number[]>;
    getMatieresByNiveauGroupAndProf(niveau: string, specialite: string | null, groupe: string, profAuthId: string): Promise<{
        id: number;
        nom_matiere: string;
    }[]>;
    getEtudiantsAppel(niveau: string, specialite: string | null, groupe: number, matiereId: number): Promise<{
        groupe: number;
        specialite: string;
        auth_id: string;
        nom: string;
        prenom: string;
        situation: string;
        matricule: string;
    }[]>;
    enregistrerAppelGlobal(matiereId: number, dateStr: string, absents: string[], presents: string[], groupe: number, niveau: string, specialite: string | null, profAuthId: string, heureDebut: string): Promise<{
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
    genererSessionQRCode(matiereId: number, groupe: number, niveau: string, specialite: string | null, profAuthId: string, heureDebut: string, profLat: number, profLng: number): Promise<{
        message: string;
        seanceId: number;
    }>;
    scannerQRCodeEtudiant(seanceId: number, studentAuthId: string, studentLat: number, studentLng: number): Promise<{
        success: boolean;
        message: string;
    }>;
    private calculerDistance;
    getListePourModification(matiereId: number, dateStr: string, niveau: string, specialite: string, groupe: number, heureDebut: string): Promise<{
        authId: string;
        nomComplet: string;
        status: string;
        matricule: string;
    }[]>;
    ModifierAppel(dto: ModifierAppelDto): Promise<{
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
    getEtudiantsAvecStatistiques(niveau: string, groupe: number, matiereId: number, specialite: string): Promise<{
        nomComplet: string;
        authId: string;
        matricule: string;
        maladeCr: boolean;
        totalAbsences: number;
        totalPresences: number;
        absencesJustifiees: number;
        absencesNonJustifiees: number;
    }[]>;
    exportStatsToExcel(niveau: string, specialite: string, groupe: any, matiereId: any, res: Response): Promise<void>;
    checkStudentAssiduiteAlerts(studentAuthId: string): Promise<any[]>;
}
