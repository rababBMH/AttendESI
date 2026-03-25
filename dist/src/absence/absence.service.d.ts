import { PrismaService } from '../prisma.service';
import { CreateAbsenceDto, ModifierAppelDto } from './dto/create-absence.dto';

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
            matiere: string;
            total_absences: number;
            absences_justifiees: number;
            taux_total: number;
            taux_justifie: number;
        }[];
    }>;
    getNiveaux(profAuthId: string): Promise<string[]>;
    getGroupesByNiveau(niveau: string, specialite: string | null): Promise<number[]>;
    getMatieresByNiveauGroupAndProf(niveau: string, specialite: string | null, groupe: string, profAuthId: string): Promise<{
        id: number;
        nom_matiere: string;
    }[]>;
    getEtudiantsAppel(niveau: string, specialite: string | null, groupe: number): Promise<{
        auth_id: string;
        nom: string;
        prenom: string;
        situation: string;
        groupe: number;
        specialite: string;
    }[]>;
    enregistrerAppelGlobal(matiereId: number, dateStr: string, absents: string[], presents: string[], groupe: number, niveau: string, specialite: string | null, profAuthId: string): Promise<{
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
    getListePourModification(matiereId: number, dateStr: string, niveau: string, specialite: string, groupe: number): Promise<{
        authId: string;
        nomComplet: string;
        status: string;
    }[]>;
    ModifierAppel(dto: ModifierAppelDto): Promise<{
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
    getEtudiantsAvecStatistiques(niveau: string, specialite: string, groupe: number, matiereId: number): Promise<{
        nomComplet: string;
        authId: string;
        totalAbsences: number;
        absencesJustifiees: number;
        absencesNonJustifiees: number;
    }[]>;
    modifierAbsence(id: number, dto: Partial<CreateAbsenceDto>): Promise<{
        id: number;
        authId: string[];
        dateAbsence: Date;
        matiereId: number;
    }>;
    private getNiveauxVisibles;
    private getMatiereIds;
    private countAbsences;
    
    getAbsencesDashboard(authId: string): Promise<{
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
    getGraphiqueAbsences(authId: string, niveau?: string): Promise<{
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
