import { TestService } from './test.service';
import { CreateTestDto } from './dto/create-test.dto';
export declare class TestController {
    private readonly testService;
    absenceService: any;
    constructor(testService: TestService);
    create(createTestDto: CreateTestDto, req: any): Promise<any>;
    getEligible(matiereId: string, dateAbsence: string, niveau: string, specialite: string, groupIds: number[]): Promise<{
        id: number;
        email: string;
        auth_id: string | null;
        role: string;
        nom: string;
        prenom: string;
        photo_url: string | null;
        etablissement: string;
        situation: string;
        groupe: number;
        section: string;
        ca_abond: string | null;
        date_retraite: Date | null;
        specialite: string | null;
        obs: string | null;
        willaya_naiss: string;
        commune: string;
        wilaya_bac: string;
        postal: number | null;
        groupe_sanguin: string | null;
        sexe: string;
        moy_bac: number;
        serie_bac: string;
        date_naissance: Date;
        maladeCr: boolean;
    }[]>;
    createRemplacement(dto: any, req: any): Promise<any>;
}
