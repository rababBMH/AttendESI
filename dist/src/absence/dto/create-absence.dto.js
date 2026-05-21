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
exports.ScannerQrDto = exports.GenererQrDto = exports.ModifierAppelDto = exports.MarquerAbsencesBody = exports.FiltreAbsenceDto = exports.CreateAbsenceDto = void 0;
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
    heureDebut;
    absents;
    presents;
}
exports.ModifierAppelDto = ModifierAppelDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 5, description: 'ID de la matière' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ModifierAppelDto.prototype, "matiereId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-03-30T00:00:00.000Z', description: 'Date de l\'absence' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ModifierAppelDto.prototype, "dateStr", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2CS', description: 'Le niveau (Situation dans la DB)' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ModifierAppelDto.prototype, "niveau", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ISI', description: 'La spécialité' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ModifierAppelDto.prototype, "specialite", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2, description: 'Numéro du groupe' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ModifierAppelDto.prototype, "groupe", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '08:30', description: 'Heure de début de la séance (format HH:MM)' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ModifierAppelDto.prototype, "heureDebut", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [String],
        example: ["86f2911a-5e60-4e44-b89e-3b7165378c60"],
        description: 'Liste des UUID des étudiants absents'
    }),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], ModifierAppelDto.prototype, "absents", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [String],
        example: ["2ef07e44-134e-4c63-93ff-9685c786144d"],
        description: 'Liste des UUID des étudiants présents'
    }),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], ModifierAppelDto.prototype, "presents", void 0);
class GenererQrDto {
    matiereId;
    groupe;
    niveau;
    specialite;
    profAuthId;
    heureDebut;
    profLat;
    profLng;
}
exports.GenererQrDto = GenererQrDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 5, description: 'ID de la matière' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], GenererQrDto.prototype, "matiereId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2, description: 'Numéro du groupe' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], GenererQrDto.prototype, "groupe", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2CS', description: 'Le niveau (Situation dans la DB)' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenererQrDto.prototype, "niveau", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ISI', description: 'La spécialité' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenererQrDto.prototype, "specialite", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'uuid-abc-123', description: 'ID du professeur' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenererQrDto.prototype, "profAuthId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '08:30', description: 'Heure de début de la séance (format HH:MM)' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], GenererQrDto.prototype, "heureDebut", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 48.8566, description: 'Latitude du professeur' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], GenererQrDto.prototype, "profLat", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2.3522, description: 'Longitude du professeur' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], GenererQrDto.prototype, "profLng", void 0);
class ScannerQrDto {
    seanceId;
    studentAuthId;
    studentLat;
    studentLng;
}
exports.ScannerQrDto = ScannerQrDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 5, description: 'ID de la séance' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ScannerQrDto.prototype, "seanceId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'uuid-abc-123', description: 'ID de l\'étudiant' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ScannerQrDto.prototype, "studentAuthId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 48.8566, description: 'Latitude de l\'étudiant' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ScannerQrDto.prototype, "studentLat", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2.3522, description: 'Longitude de l\'étudiant' }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], ScannerQrDto.prototype, "studentLng", void 0);
//# sourceMappingURL=create-absence.dto.js.map