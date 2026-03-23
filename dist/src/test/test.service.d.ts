import { PrismaService } from '../prisma.service';
import { CreateTestDto } from './dto/create-test.dto';
export declare class TestService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createTestDto: CreateTestDto): Promise<{
        matiere: {
            id: number;
            situation: string;
            specialite: string[];
            nom_matiere: string;
            coefficient: number;
            nombre_exclus: number;
            professors_auth_ids: string[];
        };
    } & {
        id: number;
        groupe: number | null;
        specialite: string | null;
        createdAt: Date;
        matiereId: number;
        date: Date;
        heureDebut: string;
        heureFin: string;
        niveau: string;
        titre: string;
        profId: string;
    }>;
    findAll(): Promise<({
        matiere: {
            id: number;
            situation: string;
            specialite: string[];
            nom_matiere: string;
            coefficient: number;
            nombre_exclus: number;
            professors_auth_ids: string[];
        };
    } & {
        id: number;
        groupe: number | null;
        specialite: string | null;
        createdAt: Date;
        matiereId: number;
        date: Date;
        heureDebut: string;
        heureFin: string;
        niveau: string;
        titre: string;
        profId: string;
    })[]>;
}
