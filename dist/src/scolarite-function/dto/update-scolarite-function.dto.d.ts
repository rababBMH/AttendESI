import { CreateScolariteFunctionDto } from './create-scolarite-function.dto';
declare const UpdateScolariteFunctionDto_base: import("@nestjs/common").Type<Partial<CreateScolariteFunctionDto>>;
export declare class UpdateScolariteFunctionDto extends UpdateScolariteFunctionDto_base {
}
export declare class FilterPlanningDto {
    niveau?: string;
    type?: 'emploi_du_temps' | 'examen' | 'all';
    specialite?: string;
    semestre?: string;
}
export {};
