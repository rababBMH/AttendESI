import { PrismaService } from '../prisma.service';
import { CreateJustificatifDto, UpdateJustificatifDto, UpdateStatutJustificatifDto } from './dto/justificatif.dto';
export declare class JustificatifService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(studentId: number, dto: CreateJustificatifDto): Promise<{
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
    findByStudent(studentId: number): Promise<({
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
    update(studentId: number, id: number, dto: UpdateJustificatifDto): Promise<{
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
    remove(studentId: number, id: number): Promise<{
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
    private findOneOrFail;
}
