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
export declare class ModifierAppelDto {
    matiereId: number;
    dateStr: string;
    niveau: string;
    specialite: string;
    groupe: number;
    heureDebut: string;
    absents: string[];
    presents: string[];
}
export declare class GenererQrDto {
    matiereId: number;
    groupe: number;
    niveau: string;
    specialite: string | null;
    profAuthId: string;
    heureDebut: string;
    profLat: number;
    profLng: number;
}
export declare class ScannerQrDto {
    seanceId: number;
    studentAuthId: string;
    studentLat: number;
    studentLng: number;
}
