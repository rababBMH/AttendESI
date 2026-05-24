export declare class CreateAdminDto {
}
export declare class ArchiveStudentDto {
    authId: string;
}
export declare class UpdateEtudiantDto {
    nom?: string;
    prenom?: string;
    email?: string;
    niveau?: string;
    specialite?: string;
    groupe?: number;
    matricule?: string;
    maladeCr?: boolean;
    dateNaissance?: Date;
    willayaNaiss?: string;
}
export declare class CreateEtudiantDto {
    nom: string;
    prenom: string;
    email?: string;
    password: string;
    niveau: string;
    specialite?: string;
    groupe: number;
    matricule: string;
    maladeCr?: boolean;
    dateNaissance?: Date;
    willayaNaiss?: string;
}
export declare class CreateProfDto {
    nom: string;
    prenom: string;
    email: string;
    password: string;
    dateNaissance: Date;
    willayaNaiss: string;
    description: string;
    modules: string[];
}
export declare class UpdateProfDto {
    nom?: string;
    prenom?: string;
    email?: string;
    description?: string;
    date_naissance: Date;
    willaya_naiss: string;
    modules?: string[];
}
export declare class CreateScolariteDto {
    nom: string;
    prenom: string;
    email: string;
    password: string;
    cycle?: string;
}
export declare class UpdateScolariteDto {
    nom?: string;
    prenom?: string;
    email?: string;
    cycle?: string;
}
export declare class SendReplyDto {
    targetAuthId: string;
    titre: string;
    message: string;
}
export declare class ExclusionActionDto {
    studentAuthId: string;
    matiereId: number;
}
export declare class ConfigurerSeuilDto {
    seuil: number;
    methode: boolean;
}
