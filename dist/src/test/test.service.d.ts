import { PrismaService } from '../prisma.service';
export declare class TestService {
    private prisma;
    constructor(prisma: PrismaService);
    private cleanTopic;
    getMatieresByNiveauGroupsAndProf(niveau: string, specialite: string | null, groupes: string[], profAuthId: string): Promise<{
        id: number;
        nom_matiere: string;
    }[]>;
    create(createTestDto: any, profAuthId: string): Promise<{
        id: number;
        specialite: string | null;
        titre: string;
        niveau: string;
        groupe: number[];
        targetStudentIds: string[];
        type: string;
        salle: string | null;
        date: Date;
        dateAbsence: Date | null;
        heureDebut: string;
        heureFin: string;
        profId: string;
        createdAt: Date;
        matiereId: number;
    }>;
    getEligibleAbsentsForRemplacement(matiereId: number, dateAbsence: string, niveau: string, specialite: string, groupIds: number[]): Promise<{
        id: number;
        situation: string;
        specialite: string | null;
        groupe: number;
        email: string;
        auth_id: string | null;
        role: string;
        nom: string;
        prenom: string;
        etablissement: string;
        section: string;
        willaya_naiss: string;
        commune: string;
        date_naissance: Date;
        maladeCr: boolean;
        matricule: string;
        fcmToken: string | null;
    }[]>;
    createRemplacement(dto: any, profAuthId: string): Promise<{
        id: number;
        specialite: string | null;
        titre: string;
        niveau: string;
        groupe: number[];
        targetStudentIds: string[];
        type: string;
        salle: string | null;
        date: Date;
        dateAbsence: Date | null;
        heureDebut: string;
        heureFin: string;
        profId: string;
        createdAt: Date;
        matiereId: number;
    }>;
    getFcmToken(authId: string): Promise<string | null>;
}
