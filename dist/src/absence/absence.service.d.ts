import { PrismaService } from '../prisma.service';
import { CreateAbsenceDto } from './dto/create-absence.dto';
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
            matiere: string;
            total_absences: number;
            absences_justifiees: number;
            taux_total: number;
            taux_justifie: number;
            critique: boolean;
        }[];
    }>;
    getNiveaux(profAuthId: string): Promise<string[]>;
    getGroupesByNiveau(niveau: string, specialite: string | null): Promise<number[]>;
    getMatieresByNiveauGroupAndProf(niveau: string, specialite: string | null, groupe: string, profAuthId: string): Promise<{
        id: number;
        nom_matiere: string;
    }[]>;
    getEtudiantsAppel(niveau: string, specialite: string | null, groupe: number): Promise<{
        id: number;
        auth_id: string;
        nom: string;
        prenom: string;
        situation: string;
        groupe: number;
        specialite: string;
    }[]>;
    marquerAbsences(matiereId: number, dateStr: string, absentsAuthIds: string[]): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getEtudiantsAvecStatistiques(niveau: string, specialite: string | null, groupe: number, matiereId: number): Promise<{
        auth_id: string;
        nom_complet: string;
        totalAbsences: number;
        absencesJustifiees: number;
    }[]>;
    modifierAbsence(id: number, dto: Partial<CreateAbsenceDto>): Promise<{
        id: number;
        dateAbsence: Date;
        authId: string[];
        matiereId: number;
    }>;
}
