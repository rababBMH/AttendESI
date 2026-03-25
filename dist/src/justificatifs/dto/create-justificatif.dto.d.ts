export declare class CreateJustificatifDto {
    matiere: string;
    date_AbsenceDebut: string;
    date_AbsenceFin: string;
    typeJustification: string;
    raison: string;
}
declare const UpdateJustificatifDto_base: typeof CreateJustificatifDto;
export declare class UpdateJustificatifDto extends UpdateJustificatifDto_base {
}
export {};
