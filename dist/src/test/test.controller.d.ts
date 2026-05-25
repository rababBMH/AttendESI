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
    getEligible(matiereId: string, dateAbsence: string, niveau: string, specialite: string, groupIds: number[]): Promise<{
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
    createRemplacement(dto: any, req: any): Promise<{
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
}
