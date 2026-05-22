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
        type: string;
        id: number;
        groupe: number[];
        specialite: string | null;
        createdAt: Date;
        dateAbsence: Date | null;
        matiereId: number;
        heureDebut: string;
        date: Date;
        heureFin: string;
        salle: string | null;
        niveau: string;
        titre: string;
        targetStudentIds: string[];
        profId: string;
    }>;
    getEligibleAbsentsForRemplacement(matiereId: number, dateAbsence: string, niveau: string, specialite: string, groupIds: number[]): Promise<{
        email: string;
        role: string;
        id: number;
        auth_id: string | null;
        nom: string;
        prenom: string;
        etablissement: string;
        situation: string;
        groupe: number;
        section: string;
        specialite: string | null;
        willaya_naiss: string;
        commune: string;
        date_naissance: Date;
        maladeCr: boolean;
        matricule: string;
        fcmToken: string | null;
    }[]>;
    createRemplacement(dto: any, profAuthId: string): Promise<{
        type: string;
        id: number;
        groupe: number[];
        specialite: string | null;
        createdAt: Date;
        dateAbsence: Date | null;
        matiereId: number;
        heureDebut: string;
        date: Date;
        heureFin: string;
        salle: string | null;
        niveau: string;
        titre: string;
        targetStudentIds: string[];
        profId: string;
    }>;
    getFcmToken(authId: string): Promise<string | null>;
}
