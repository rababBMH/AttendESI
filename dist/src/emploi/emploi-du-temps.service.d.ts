import { PrismaService } from '../prisma.service';
import { CreateEmploiDto, TypeSeance, UpdateEmploiDto } from './dto/emploi.dto';
export declare class EmploiDuTempsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateEmploiDto): Promise<{
        professeur: {
            email: string;
            role: string;
            nom: string;
            prenom: string;
            id_prof: number;
        };
        matiere: {
            id: number;
            situation: string;
            nom_matiere: string;
            coefficient: number;
        };
    } & {
        id: number;
        groupe: number;
        id_prof: number;
        jour: string;
        heure_debut: string;
        heure_fin: string;
        id_matiere: number;
        salle: string;
        type_seance: string;
    }>;
    findByGroupe(groupe: number, type?: TypeSeance): Promise<({
        professeur: {
            email: string;
            role: string;
            nom: string;
            prenom: string;
            id_prof: number;
        };
        matiere: {
            id: number;
            situation: string;
            nom_matiere: string;
            coefficient: number;
        };
    } & {
        id: number;
        groupe: number;
        id_prof: number;
        jour: string;
        heure_debut: string;
        heure_fin: string;
        id_matiere: number;
        salle: string;
        type_seance: string;
    })[]>;
    findByGroupeGroupedByDay(groupe: number, type?: TypeSeance): Promise<Record<string, ({
        professeur: {
            email: string;
            role: string;
            nom: string;
            prenom: string;
            id_prof: number;
        };
        matiere: {
            id: number;
            situation: string;
            nom_matiere: string;
            coefficient: number;
        };
    } & {
        id: number;
        groupe: number;
        id_prof: number;
        jour: string;
        heure_debut: string;
        heure_fin: string;
        id_matiere: number;
        salle: string;
        type_seance: string;
    })[]>>;
    findAll(): Promise<({
        professeur: {
            email: string;
            role: string;
            nom: string;
            prenom: string;
            id_prof: number;
        };
        matiere: {
            id: number;
            situation: string;
            nom_matiere: string;
            coefficient: number;
        };
    } & {
        id: number;
        groupe: number;
        id_prof: number;
        jour: string;
        heure_debut: string;
        heure_fin: string;
        id_matiere: number;
        salle: string;
        type_seance: string;
    })[]>;
    update(id: number, dto: UpdateEmploiDto): Promise<{
        professeur: {
            email: string;
            role: string;
            nom: string;
            prenom: string;
            id_prof: number;
        };
        matiere: {
            id: number;
            situation: string;
            nom_matiere: string;
            coefficient: number;
        };
    } & {
        id: number;
        groupe: number;
        id_prof: number;
        jour: string;
        heure_debut: string;
        heure_fin: string;
        id_matiere: number;
        salle: string;
        type_seance: string;
    }>;
    remove(id: number): Promise<{
        message: string;
    }>;
    private findOneOrFail;
    private ensureMatiereExists;
    private ensureProfExists;
}
