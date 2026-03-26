import { PrismaService } from '../prisma.service';
import { CreateTestDto } from './dto/create-test.dto';
export declare class TestService {
    private prisma;
    constructor(prisma: PrismaService);
    private cleanTopic;
    create(createTestDto: CreateTestDto, profAuthId: string): Promise<any>;
    getEligibleAbsentsForRemplacement(matiereId: number, dateAbsence: string, niveau: string, specialite: string, groupIds: number[]): Promise<{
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
    createRemplacement(dto: any, profAuthId: string): Promise<any>;
}
