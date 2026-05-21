"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModifierAbsenceExamenDto = exports.CreateContactAdminScolariteDto = exports.CreateScolariteFunctionDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateScolariteFunctionDto {
}
exports.CreateScolariteFunctionDto = CreateScolariteFunctionDto;
class CreateContactAdminScolariteDto extends (0, swagger_1.PartialType)(CreateScolariteFunctionDto) {
    sujet;
    description;
    fileUrls;
}
exports.CreateContactAdminScolariteDto = CreateContactAdminScolariteDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Impossible de modifier mon emploi du temps' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateContactAdminScolariteDto.prototype, "sujet", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Bonjour, je rencontre un problème avec...' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateContactAdminScolariteDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: [String],
        example: ['/uploads/contact/temp/uuid.pdf'],
        description: 'URLs temporaires des fichiers uploadés',
    }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], CreateContactAdminScolariteDto.prototype, "fileUrls", void 0);
class ModifierAbsenceExamenDto {
    absences;
    presences;
}
exports.ModifierAbsenceExamenDto = ModifierAbsenceExamenDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Liste des auth_id des étudiants absents",
        example: ['student_auth_id_1', 'student_auth_id_2']
    }),
    __metadata("design:type", Array)
], ModifierAbsenceExamenDto.prototype, "absences", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: "Liste des auth_id des étudiants absents",
        example: ['student_auth_id_1', 'student_auth_id_2']
    }),
    __metadata("design:type", Array)
], ModifierAbsenceExamenDto.prototype, "presences", void 0);
//# sourceMappingURL=create-scolarite-function.dto.js.map