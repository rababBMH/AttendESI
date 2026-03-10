import { PrismaService } from '../prisma.service';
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
}
