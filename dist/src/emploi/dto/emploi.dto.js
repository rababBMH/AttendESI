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
exports.UpdateEmploiDto = exports.CreateEmploiDto = exports.TypeSeance = exports.JourSemaine = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
var JourSemaine;
(function (JourSemaine) {
    JourSemaine["DIMANCHE"] = "Dimanche";
    JourSemaine["LUNDI"] = "Lundi";
    JourSemaine["MARDI"] = "Mardi";
    JourSemaine["MERCREDI"] = "Mercredi";
    JourSemaine["JEUDI"] = "Jeudi";
    JourSemaine["VENDREDI"] = "Vendredi";
    JourSemaine["SAMEDI"] = "Samedi";
})(JourSemaine || (exports.JourSemaine = JourSemaine = {}));
var TypeSeance;
(function (TypeSeance) {
    TypeSeance["NORMAL"] = "Normal";
    TypeSeance["EXAMEN"] = "Examen";
    TypeSeance["REMPLACEMENT"] = "Remplacement";
})(TypeSeance || (exports.TypeSeance = TypeSeance = {}));
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
class CreateEmploiDto {
    jour;
    heure_debut;
    heure_fin;
    id_matiere;
    id_prof;
    salle;
    type_seance;
    groupe;
}
exports.CreateEmploiDto = CreateEmploiDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: JourSemaine }),
    (0, class_validator_1.IsEnum)(JourSemaine),
    __metadata("design:type", String)
], CreateEmploiDto.prototype, "jour", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '09:00' }),
    (0, class_validator_1.Matches)(TIME),
    __metadata("design:type", String)
], CreateEmploiDto.prototype, "heure_debut", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '11:00' }),
    (0, class_validator_1.Matches)(TIME),
    __metadata("design:type", String)
], CreateEmploiDto.prototype, "heure_fin", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreateEmploiDto.prototype, "id_matiere", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreateEmploiDto.prototype, "id_prof", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateEmploiDto.prototype, "salle", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: TypeSeance }),
    (0, class_validator_1.IsEnum)(TypeSeance),
    __metadata("design:type", String)
], CreateEmploiDto.prototype, "type_seance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreateEmploiDto.prototype, "groupe", void 0);
class UpdateEmploiDto {
    jour;
    heure_debut;
    heure_fin;
    id_matiere;
    id_prof;
    salle;
    type_seance;
}
exports.UpdateEmploiDto = UpdateEmploiDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: JourSemaine }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(JourSemaine),
    __metadata("design:type", String)
], UpdateEmploiDto.prototype, "jour", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(TIME),
    __metadata("design:type", String)
], UpdateEmploiDto.prototype, "heure_debut", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(TIME),
    __metadata("design:type", String)
], UpdateEmploiDto.prototype, "heure_fin", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UpdateEmploiDto.prototype, "id_matiere", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], UpdateEmploiDto.prototype, "id_prof", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateEmploiDto.prototype, "salle", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: TypeSeance }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(TypeSeance),
    __metadata("design:type", String)
], UpdateEmploiDto.prototype, "type_seance", void 0);
//# sourceMappingURL=emploi.dto.js.map