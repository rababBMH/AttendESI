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
exports.UpdateStatutContactDto = exports.RepondreContactDto = exports.CreateContactDto = exports.StatutMessage = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
var StatutMessage;
(function (StatutMessage) {
    StatutMessage["NON_LU"] = "non_lu";
    StatutMessage["LU"] = "lu";
    StatutMessage["REPONDU"] = "repondu";
})(StatutMessage || (exports.StatutMessage = StatutMessage = {}));
class CreateContactDto {
    sujet;
    description;
}
exports.CreateContactDto = CreateContactDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Sujet du message (résumé en une phrase)' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateContactDto.prototype, "sujet", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Description détaillée de la situation' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateContactDto.prototype, "description", void 0);
class RepondreContactDto {
    reponse;
}
exports.RepondreContactDto = RepondreContactDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Réponse de l\'admin' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], RepondreContactDto.prototype, "reponse", void 0);
class UpdateStatutContactDto {
    statut;
}
exports.UpdateStatutContactDto = UpdateStatutContactDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: StatutMessage }),
    (0, class_validator_1.IsEnum)(StatutMessage),
    __metadata("design:type", String)
], UpdateStatutContactDto.prototype, "statut", void 0);
//# sourceMappingURL=CreateContactDto.dto.js.map