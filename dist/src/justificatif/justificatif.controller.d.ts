import { JustificatifService } from './justificatif.service';
import { CreateJustificatifDto, UpdateJustificatifDto, UpdateStatutJustificatifDto } from './dto/justificatif.dto';
export declare class JustificatifController {
    private readonly justificatifService;
    constructor(justificatifService: JustificatifService);
    create(req: any, dto: CreateJustificatifDto): Promise<{
        matiere: {
            id: number;
            nom_matiere: string;
            coefficient: number;
            situation: string;
        };
    } & {
        date_absence: Date;
        type_justification: string;
        raison: string;
        document_url: string | null;
        statut: string;
        commentaire: string | null;
        created_at: Date;
        updated_at: Date;
        id: number;
        id_etudiant: number;
        id_matiere: number;
    }>;
    uploadDocument(file: Express.Multer.File): {
        document_url: string;
    };
    findMine(req: any): Promise<({
        matiere: {
            id: number;
            nom_matiere: string;
            coefficient: number;
            situation: string;
        };
    } & {
        date_absence: Date;
        type_justification: string;
        raison: string;
        document_url: string | null;
        statut: string;
        commentaire: string | null;
        created_at: Date;
        updated_at: Date;
        id: number;
        id_etudiant: number;
        id_matiere: number;
    })[]>;
    update(req: any, id: number, dto: UpdateJustificatifDto): Promise<{
        matiere: {
            id: number;
            nom_matiere: string;
            coefficient: number;
            situation: string;
        };
    } & {
        date_absence: Date;
        type_justification: string;
        raison: string;
        document_url: string | null;
        statut: string;
        commentaire: string | null;
        created_at: Date;
        updated_at: Date;
        id: number;
        id_etudiant: number;
        id_matiere: number;
    }>;
    remove(req: any, id: number): Promise<{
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
        matiere: {
            id: number;
            nom_matiere: string;
            coefficient: number;
            situation: string;
        };
    } & {
        date_absence: Date;
        type_justification: string;
        raison: string;
        document_url: string | null;
        statut: string;
        commentaire: string | null;
        created_at: Date;
        updated_at: Date;
        id: number;
        id_etudiant: number;
        id_matiere: number;
    })[]>;
    updateStatut(id: number, dto: UpdateStatutJustificatifDto): Promise<{
        etudiant: {
            id: number;
            email: string;
            nom: string;
            prenom: string;
        };
        matiere: {
            id: number;
            nom_matiere: string;
            coefficient: number;
            situation: string;
        };
    } & {
        date_absence: Date;
        type_justification: string;
        raison: string;
        document_url: string | null;
        statut: string;
        commentaire: string | null;
        created_at: Date;
        updated_at: Date;
        id: number;
        id_etudiant: number;
        id_matiere: number;
    }>;
}
