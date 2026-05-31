import { TestService } from './test.service';
import { CreateTestDto } from './dto/create-test.dto';
export declare class TestController {
    private readonly testService;
    absenceService: any;
    constructor(testService: TestService);
    getMatieresCommunes(niveau: string, specialite: string, groupes: string | string[], req: any): Promise<{
        id: number;
        nom_matiere: string;
    }[]>;
    create(createTestDto: CreateTestDto, req: any): Promise<{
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
    getEligible(matiereId: string, dateAbsence: string, niveau: string, specialite: string, groupIds: number[]): Promise<{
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
    createRemplacement(dto: any, req: any): Promise<{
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
}
