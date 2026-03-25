export declare enum TypeJustificatif {
    MEDICAL = "medical",
    FAMILIAL = "familial",
    AUTRE = "autre"
}
export declare enum StatutJustificatif {
    EN_ATTENTE = "en_attente",
    ACCEPTE = "accepte",
    REFUSE = "refuse"
}
export declare class CreateJustificatifDto {
    id_matiere: number;
    date_absence: string;
    type_justification: TypeJustificatif;
    raison: string;
    document_url?: string;
}
export declare class UpdateJustificatifDto {
    type_justification?: TypeJustificatif;
    raison?: string;
    document_url?: string;
}
export declare class UpdateStatutJustificatifDto {
    statut: StatutJustificatif;
    commentaire?: string;
}
