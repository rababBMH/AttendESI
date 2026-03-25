export declare enum StatutMessage {
    NON_LU = "non_lu",
    LU = "lu",
    REPONDU = "repondu"
}
export declare class CreateContactDto {
    sujet: string;
    description: string;
}
export declare class RepondreContactDto {
    reponse: string;
}
export declare class UpdateStatutContactDto {
    statut: StatutMessage;
}
