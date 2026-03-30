import { CreateScolariteFunctionDto } from './create-scolarite-function.dto';
declare const UpdateScolariteFunctionDto_base: import("@nestjs/common").Type<Partial<CreateScolariteFunctionDto>>;
export declare class UpdateScolariteFunctionDto extends UpdateScolariteFunctionDto_base {
}
declare const FilterPlanningDto_base: import("@nestjs/common").Type<Partial<CreateScolariteFunctionDto>>;
export declare class FilterPlanningDto extends FilterPlanningDto_base {
    niveau?: string;
    type?: 'emploi_du_temps' | 'examen' | 'all';
    specialite?: string;
    semestre?: string;
}
export {};
