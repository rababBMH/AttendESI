export declare class CreateScolariteFunctionDto {
}
declare const CreateContactAdminScolariteDto_base: import("@nestjs/common").Type<Partial<CreateScolariteFunctionDto>>;
export declare class CreateContactAdminScolariteDto extends CreateContactAdminScolariteDto_base {
    sujet: string;
    description: string;
    fileUrls?: string[];
}
export declare class ModifierAbsenceExamenDto {
    absences: string[];
    presences: string[];
}
export {};
