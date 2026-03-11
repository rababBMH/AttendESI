export declare class CreateAbsenceDto {
    matiereId: number;
    dateAbsence?: string;
    authId: string;
}
export declare class FiltreAbsenceDto {
    niveau: string;
    groupe: string;
    matiereId: number;
    dateAbsence: string;
}
export declare class MarquerAbsencesBody {
    filtre: FiltreAbsenceDto;
    absences: {
        authId: string;
        present: boolean;
    }[];
}
