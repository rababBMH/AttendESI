import { PrismaService } from '../prisma.service';
import { CreateContactDto, RepondreContactDto } from './dto/CreateContactDto.dto';
export declare class ContactService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(studentId: number, dto: CreateContactDto): Promise<{
        etudiant: {
            email: string;
            id: number;
            nom: string;
            prenom: string;
            groupe: number;
        };
    } & {
        description: string;
        id: number;
        sujet: string;
        reponse: string | null;
        statut: string;
        created_at: Date;
        updated_at: Date;
        id_etudiant: number;
    }>;
    findByStudent(studentId: number): Promise<{
        description: string;
        id: number;
        sujet: string;
        reponse: string | null;
        statut: string;
        created_at: Date;
        updated_at: Date;
        id_etudiant: number;
    }[]>;
    removeByStudent(studentId: number, id: number): Promise<{
        message: string;
    }>;
    findAll(): Promise<({
        etudiant: {
            email: string;
            id: number;
            nom: string;
            prenom: string;
            groupe: number;
        };
    } & {
        description: string;
        id: number;
        sujet: string;
        reponse: string | null;
        statut: string;
        created_at: Date;
        updated_at: Date;
        id_etudiant: number;
    })[]>;
    findUnread(): Promise<({
        etudiant: {
            email: string;
            id: number;
            nom: string;
            prenom: string;
        };
    } & {
        description: string;
        id: number;
        sujet: string;
        reponse: string | null;
        statut: string;
        created_at: Date;
        updated_at: Date;
        id_etudiant: number;
    })[]>;
    repondre(id: number, dto: RepondreContactDto): Promise<{
        etudiant: {
            email: string;
            id: number;
            nom: string;
            prenom: string;
        };
    } & {
        description: string;
        id: number;
        sujet: string;
        reponse: string | null;
        statut: string;
        created_at: Date;
        updated_at: Date;
        id_etudiant: number;
    }>;
    marquerLu(id: number): Promise<{
        description: string;
        id: number;
        sujet: string;
        reponse: string | null;
        statut: string;
        created_at: Date;
        updated_at: Date;
        id_etudiant: number;
    }>;
    remove(id: number): Promise<{
        message: string;
    }>;
    private findOneOrFail;
}
