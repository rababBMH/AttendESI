import { PrismaService } from '../prisma.service';
import { CreateAbsenceDto, FiltreAbsenceDto } from './dto/create-absence.dto';
export declare class AbsenceService {
    private prisma;
    constructor(prisma: PrismaService);
    getAccueil(authId: string): Promise<{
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
    getGroupesByNiveau(niveau: string): Promise<number[]>;
    getMatieresByGroupe(groupe: number): Promise<{
        id: number;
        nom_matiere: string;
    }[]>;
    getEtudiantsByGroupe(groupe: number): Promise<{
        id: number;
        auth_id: string;
        nom: string;
        prenom: string;
        groupe: number;
        specialite: string;
    }[]>;
    marquerAbsences(dto: FiltreAbsenceDto, absences: {
        authId: string;
        present: boolean;
    }[]): Promise<{
        message: string;
        absences: {
            id: number;
            dateAbsence: Date;
            authId: string;
            matiereId: number;
        }[];
    }>;
    getListeAbsencesParGroupe(groupe: number, matiereId: number): Promise<{
        id: number;
        nom: string;
        prenom: string;
        auth_id: string;
        total_absences: number;
        absences_justifiees: number;
    }[]>;
    modifierAbsence(id: number, dto: Partial<CreateAbsenceDto>): Promise<{
        id: number;
        dateAbsence: Date;
        authId: string;
        matiereId: number;
    }>;
}
