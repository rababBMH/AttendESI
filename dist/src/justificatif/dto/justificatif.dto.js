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
exports.UpdateStatutJustificatifDto = exports.UpdateJustificatifDto = exports.CreateJustificatifDto = exports.StatutJustificatif = exports.TypeJustificatif = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
var TypeJustificatif;
(function (TypeJustificatif) {
    TypeJustificatif["MEDICAL"] = "medical";
    TypeJustificatif["FAMILIAL"] = "familial";
    TypeJustificatif["AUTRE"] = "autre";
})(TypeJustificatif || (exports.TypeJustificatif = TypeJustificatif = {}));
var StatutJustificatif;
(function (StatutJustificatif) {
    StatutJustificatif["EN_ATTENTE"] = "en_attente";
    StatutJustificatif["ACCEPTE"] = "accepte";
    StatutJustificatif["REFUSE"] = "refuse";
})(StatutJustificatif || (exports.StatutJustificatif = StatutJustificatif = {}));
class CreateJustificatifDto {
    id_matiere;
    date_absence;
    type_justification;
    raison;
    document_url;
}
exports.CreateJustificatifDto = CreateJustificatifDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreateJustificatifDto.prototype, "id_matiere", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateJustificatifDto.prototype, "date_absence", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: TypeJustificatif }),
    (0, class_validator_1.IsEnum)(TypeJustificatif),
    __metadata("design:type", String)
], CreateJustificatifDto.prototype, "type_justification", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateJustificatifDto.prototype, "raison", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateJustificatifDto.prototype, "document_url", void 0);
class UpdateJustificatifDto {
    type_justification;
    raison;
    document_url;
}
exports.UpdateJustificatifDto = UpdateJustificatifDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: TypeJustificatif }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(TypeJustificatif),
    __metadata("design:type", String)
], UpdateJustificatifDto.prototype, "type_justification", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateJustificatifDto.prototype, "raison", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateJustificatifDto.prototype, "document_url", void 0);
class UpdateStatutJustificatifDto {
    statut;
    commentaire;
}
exports.UpdateStatutJustificatifDto = UpdateStatutJustificatifDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: StatutJustificatif }),
    (0, class_validator_1.IsEnum)(StatutJustificatif),
    __metadata("design:type", String)
], UpdateStatutJustificatifDto.prototype, "statut", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateStatutJustificatifDto.prototype, "commentaire", void 0);
//# sourceMappingURL=justificatif.dto.js.map