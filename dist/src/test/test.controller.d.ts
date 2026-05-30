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
    getEligible(matiereId: string, dateAbsence: string, niveau: string, specialite: string, groupIds: number[]): Promise<{
        email: string;
        role: string;
        fcmToken: string | null;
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
    }[]>;
    createRemplacement(dto: any, req: any): Promise<{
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
}
