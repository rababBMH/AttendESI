import * as runtime from "@prisma/client/runtime/index-browser";
export type * from '../models.js';
export type * from './prismaNamespace.js';
export declare const Decimal: typeof runtime.Decimal;
export declare const NullTypes: {
    DbNull: (new (secret: never) => typeof runtime.DbNull);
    JsonNull: (new (secret: never) => typeof runtime.JsonNull);
    AnyNull: (new (secret: never) => typeof runtime.AnyNull);
};
export declare const DbNull: import("@prisma/client-runtime-utils").DbNullClass;
export declare const JsonNull: import("@prisma/client-runtime-utils").JsonNullClass;
export declare const AnyNull: import("@prisma/client-runtime-utils").AnyNullClass;
export declare const ModelName: {
    readonly etudiant: "etudiant";
    readonly Professeur: "Professeur";
    readonly Matiere: "Matiere";
};
export type ModelName = (typeof ModelName)[keyof typeof ModelName];
export declare const TransactionIsolationLevel: {
    readonly ReadUncommitted: "ReadUncommitted";
    readonly ReadCommitted: "ReadCommitted";
    readonly RepeatableRead: "RepeatableRead";
    readonly Serializable: "Serializable";
};
export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel];
export declare const EtudiantScalarFieldEnum: {
    readonly n_inscription_rand: "n_inscription_rand";
    readonly password: "password";
    readonly nom: "nom";
    readonly prenom: "prenom";
    readonly etablissement: "etablissement";
    readonly situation: "situation";
    readonly groupe: "groupe";
    readonly ca_abond: "ca_abond";
    readonly date_retraite: "date_retraite";
    readonly specialite: "specialite";
    readonly obs: "obs";
    readonly willaya_naiss: "willaya_naiss";
    readonly commune: "commune";
    readonly wilaya_bac: "wilaya_bac";
    readonly postal: "postal";
    readonly groupe_sanguin: "groupe_sanguin";
    readonly sexe: "sexe";
    readonly moy_bac: "moy_bac";
    readonly serie_bac: "serie_bac";
    readonly date_naissance: "date_naissance";
};
export type EtudiantScalarFieldEnum = (typeof EtudiantScalarFieldEnum)[keyof typeof EtudiantScalarFieldEnum];
export declare const ProfesseurScalarFieldEnum: {
    readonly id_prof: "id_prof";
    readonly nom: "nom";
    readonly prenom: "prenom";
    readonly email: "email";
    readonly mot_de_passe: "mot_de_passe";
};
export type ProfesseurScalarFieldEnum = (typeof ProfesseurScalarFieldEnum)[keyof typeof ProfesseurScalarFieldEnum];
export declare const MatiereScalarFieldEnum: {
    readonly id: "id";
    readonly nom_matiere: "nom_matiere";
    readonly coefficient: "coefficient";
    readonly situation: "situation";
    readonly specialite: "specialite";
};
export type MatiereScalarFieldEnum = (typeof MatiereScalarFieldEnum)[keyof typeof MatiereScalarFieldEnum];
export declare const SortOrder: {
    readonly asc: "asc";
    readonly desc: "desc";
};
export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];
export declare const QueryMode: {
    readonly default: "default";
    readonly insensitive: "insensitive";
};
export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode];
export declare const NullsOrder: {
    readonly first: "first";
    readonly last: "last";
};
export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder];
