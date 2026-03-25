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
exports.CreateTestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateTestDto {
    titre;
    niveau;
    specialite;
    groupe;
    targetStudentIds;
    matiereId;
    date;
    heureDebut;
    heureFin;
    type;
    salle;
}
exports.CreateTestDto = CreateTestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Test TP Machine Learning' }),
    __metadata("design:type", String)
], CreateTestDto.prototype, "titre", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2CS' }),
    __metadata("design:type", String)
], CreateTestDto.prototype, "niveau", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'IASD', required: false }),
    __metadata("design:type", String)
], CreateTestDto.prototype, "specialite", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: [1, 2],
        required: false,
        type: [Number],
        description: 'Liste des IDs des groupes concernés'
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsInt)({ each: true }),
    __metadata("design:type", Array)
], CreateTestDto.prototype, "groupe", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateTestDto.prototype, "targetStudentIds", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1 }),
    __metadata("design:type", Number)
], CreateTestDto.prototype, "matiereId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-03-25' }),
    __metadata("design:type", String)
], CreateTestDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '08:30' }),
    __metadata("design:type", String)
], CreateTestDto.prototype, "heureDebut", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '10:30' }),
    __metadata("design:type", String)
], CreateTestDto.prototype, "heureFin", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: "Test Normale" }),
    __metadata("design:type", String)
], CreateTestDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: "TP08" }),
    __metadata("design:type", String)
], CreateTestDto.prototype, "salle", void 0);
//# sourceMappingURL=create-test.dto.js.map