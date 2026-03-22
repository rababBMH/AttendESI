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
exports.ModifierAppelDto = exports.MarquerAbsencesBody = exports.FiltreAbsenceDto = exports.CreateAbsenceDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateAbsenceDto {
    matiereId;
    dateAbsence;
    authId;
}
exports.CreateAbsenceDto = CreateAbsenceDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreateAbsenceDto.prototype, "matiereId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAbsenceDto.prototype, "dateAbsence", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateAbsenceDto.prototype, "authId", void 0);
class FiltreAbsenceDto {
    niveau;
    groupe;
    matiereId;
    dateAbsence;
}
exports.FiltreAbsenceDto = FiltreAbsenceDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], FiltreAbsenceDto.prototype, "niveau", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], FiltreAbsenceDto.prototype, "groupe", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], FiltreAbsenceDto.prototype, "matiereId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], FiltreAbsenceDto.prototype, "dateAbsence", void 0);
class MarquerAbsencesBody {
    filtre;
    absences;
}
exports.MarquerAbsencesBody = MarquerAbsencesBody;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", FiltreAbsenceDto)
], MarquerAbsencesBody.prototype, "filtre", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Array)
], MarquerAbsencesBody.prototype, "absences", void 0);
class ModifierAppelDto {
    matiereId;
    dateStr;
    niveau;
    specialite;
    groupe;
    absents;
    presents;
}
exports.ModifierAppelDto = ModifierAppelDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 5 }),
    __metadata("design:type", Number)
], ModifierAppelDto.prototype, "matiereId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-03-15' }),
    __metadata("design:type", String)
], ModifierAppelDto.prototype, "dateStr", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2CS' }),
    __metadata("design:type", String)
], ModifierAppelDto.prototype, "niveau", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ISI' }),
    __metadata("design:type", String)
], ModifierAppelDto.prototype, "specialite", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2 }),
    __metadata("design:type", Number)
], ModifierAppelDto.prototype, "groupe", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [String],
        example: ['auth_id_1', 'auth_id_2'],
        description: 'قائمة معرفات الطلاب الغائبين'
    }),
    __metadata("design:type", Array)
], ModifierAppelDto.prototype, "absents", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [String],
        example: ['auth_id_3', 'auth_id_4'],
        description: 'قائمة معرفات الطلاب الحاضرين'
    }),
    __metadata("design:type", Array)
], ModifierAppelDto.prototype, "presents", void 0);
//# sourceMappingURL=create-absence.dto.js.map