export declare class CreateJustificatifDto {
    matiere: string;
    dateAbsence: string;
    typeJustification: string;
    raison: string;
    status: string;
}
declare const UpdateJustificatifDto_base: typeof CreateJustificatifDto;
export declare class UpdateJustificatifDto extends UpdateJustificatifDto_base {
}
export {};
