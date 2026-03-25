import { ContactService } from './contact.service';
import { CreateContactDto, RepondreContactDto } from './dto/CreateContactDto.dto';
export declare class ContactController {
    private readonly contactService;
    constructor(contactService: ContactService);
    create(req: any, dto: CreateContactDto): Promise<{
        etudiant: {
            id: number;
            email: string;
            nom: string;
            prenom: string;
            groupe: number;
        };
    } & {
        sujet: string;
        description: string;
        reponse: string | null;
        statut: string;
        created_at: Date;
        updated_at: Date;
        id: number;
        id_etudiant: number;
    }>;
    findMine(req: any): Promise<{
        sujet: string;
        description: string;
        reponse: string | null;
        statut: string;
        created_at: Date;
        updated_at: Date;
        id: number;
        id_etudiant: number;
    }[]>;
    removeOwn(req: any, id: number): Promise<{
        message: string;
    }>;
    findAll(): Promise<({
        etudiant: {
            id: number;
            email: string;
            nom: string;
            prenom: string;
            groupe: number;
        };
    } & {
        sujet: string;
        description: string;
        reponse: string | null;
        statut: string;
        created_at: Date;
        updated_at: Date;
        id: number;
        id_etudiant: number;
    })[]>;
    findUnread(): Promise<({
        etudiant: {
            id: number;
            email: string;
            nom: string;
            prenom: string;
        };
    } & {
        sujet: string;
        description: string;
        reponse: string | null;
        statut: string;
        created_at: Date;
        updated_at: Date;
        id: number;
        id_etudiant: number;
    })[]>;
    repondre(id: number, dto: RepondreContactDto): Promise<{
        etudiant: {
            id: number;
            email: string;
            nom: string;
            prenom: string;
        };
    } & {
        sujet: string;
        description: string;
        reponse: string | null;
        statut: string;
        created_at: Date;
        updated_at: Date;
        id: number;
        id_etudiant: number;
    }>;
    marquerLu(id: number): Promise<{
        sujet: string;
        description: string;
        reponse: string | null;
        statut: string;
        created_at: Date;
        updated_at: Date;
        id: number;
        id_etudiant: number;
    }>;
    remove(id: number): Promise<{
        message: string;
    }>;
}
