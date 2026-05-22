import { PrismaService } from '../prisma.service';
import { CreateTestDto } from './dto/create-test.dto';
export declare class TestService {
    private prisma;
    constructor(prisma: PrismaService);
    private cleanTopic;
    getMatieresByNiveauGroupsAndProf(niveau: string, specialite: string | null, groupes: string[], profAuthId: string): Promise<{
        id: number;
        nom_matiere: string;
    }[]>;
    create(createTestDto: CreateTestDto, profAuthId: string): Promise<{
        id: number;
        specialite: string | null;
        heureDebut: string;
        heureFin: string;
        salle: string | null;
        groupe: number[];
        matiereId: number;
        titre: string;
        niveau: string;
        targetStudentIds: string[];
        type: string;
        date: Date;
        dateAbsence: Date | null;
        profId: string;
        createdAt: Date;
    }>;
    getEligibleAbsentsForRemplacement(matiereId: number, dateAbsence: string, niveau: string, specialite: string, groupIds: number[]): Promise<{
        id: number;
        situation: string;
        specialite: string | null;
        auth_id: string | null;
        nom: string;
        prenom: string;
        email: string;
        role: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        groupe: number;
        section: string;
        etablissement: string;
        commune: string;
        maladeCr: boolean;
        matricule: string;
    }[]>;
    createRemplacement(dto: any, profAuthId: string): Promise<{
        id: number;
        specialite: string | null;
        heureDebut: string;
        heureFin: string;
        salle: string | null;
        groupe: number[];
        matiereId: number;
        titre: string;
        niveau: string;
        targetStudentIds: string[];
        type: string;
        date: Date;
        dateAbsence: Date | null;
        profId: string;
        createdAt: Date;
    }>;
    getFcmToken(authId: string): Promise<string | null>;
}
