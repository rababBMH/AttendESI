import { CreateScolariteFunctionDto } from './create-scolarite-function.dto';
declare const UpdateScolariteFunctionDto_base: import("@nestjs/common").Type<Partial<CreateScolariteFunctionDto>>;
export declare class UpdateScolariteFunctionDto extends UpdateScolariteFunctionDto_base {
}
export declare class FilterEmploiDto {
    niveau?: string;
    specialite?: string;
}
export declare class CreateAbsenceExamenDto {
    situation: string;
    examenId: number;
    absences: string[];
    presences: string[];
}
export declare class RepondreContactDto {
    titre: string;
    description: string;
}
export {};
