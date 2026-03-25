export declare enum JourSemaine {
    DIMANCHE = "Dimanche",
    LUNDI = "Lundi",
    MARDI = "Mardi",
    MERCREDI = "Mercredi",
    JEUDI = "Jeudi",
    VENDREDI = "Vendredi",
    SAMEDI = "Samedi"
}
export declare enum TypeSeance {
    NORMAL = "Normal",
    EXAMEN = "Examen",
    REMPLACEMENT = "Remplacement"
}
export declare class CreateEmploiDto {
    jour: JourSemaine;
    heure_debut: string;
    heure_fin: string;
    id_matiere: number;
    id_prof: number;
    salle: string;
    type_seance: TypeSeance;
    groupe: number;
}
export declare class UpdateEmploiDto {
    jour?: JourSemaine;
    heure_debut?: string;
    heure_fin?: string;
    id_matiere?: number;
    id_prof?: number;
    salle?: string;
    type_seance?: TypeSeance;
}
