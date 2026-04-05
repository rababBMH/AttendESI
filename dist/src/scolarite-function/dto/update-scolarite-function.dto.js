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
exports.RepondreContactDto = exports.CreateAbsenceExamenDto = exports.FilterEmploiDto = exports.UpdateScolariteFunctionDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_scolarite_function_dto_1 = require("./create-scolarite-function.dto");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class UpdateScolariteFunctionDto extends (0, swagger_1.PartialType)(create_scolarite_function_dto_1.CreateScolariteFunctionDto) {
}
exports.UpdateScolariteFunctionDto = UpdateScolariteFunctionDto;
class FilterEmploiDto {
    niveau;
    specialite;
}
exports.FilterEmploiDto = FilterEmploiDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_transformer_1.Transform)(({ value }) => value?.trim()),
    __metadata("design:type", String)
], FilterEmploiDto.prototype, "niveau", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_transformer_1.Transform)(({ value }) => value?.trim()),
    __metadata("design:type", String)
], FilterEmploiDto.prototype, "specialite", void 0);
class CreateAbsenceExamenDto {
    situation;
    examenId;
    absences;
    presences;
}
exports.CreateAbsenceExamenDto = CreateAbsenceExamenDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1CS' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAbsenceExamenDto.prototype, "situation", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1 }),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreateAbsenceExamenDto.prototype, "examenId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: ['auth_id_1', 'auth_id_2'] }),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], CreateAbsenceExamenDto.prototype, "absences", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: ['auth_id_3'] }),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], CreateAbsenceExamenDto.prototype, "presences", void 0);
class RepondreContactDto {
    titre;
    description;
}
exports.RepondreContactDto = RepondreContactDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Réponse à votre message' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], RepondreContactDto.prototype, "titre", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Bonjour, nous avons résolu le problème...' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], RepondreContactDto.prototype, "description", void 0);
//# sourceMappingURL=update-scolarite-function.dto.js.map