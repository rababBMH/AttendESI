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
exports.CreateNotificationDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateNotificationDto {
    title;
    content;
    target_student_id;
    target_group;
    target_situation;
    is_global;
}
exports.CreateNotificationDto = CreateNotificationDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Examen finale',
        description: 'Titre de la notification'
    }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateNotificationDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Vous avez un examen final le 15 juin.',
        description: 'Contenu de la notification'
    }),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateNotificationDto.prototype, "content", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '123',
        description: 'ID de l\'étudiant cible'
    }),
    __metadata("design:type", String)
], CreateNotificationDto.prototype, "target_student_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Groupe cible'
    }),
    __metadata("design:type", Number)
], CreateNotificationDto.prototype, "target_group", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'situation1',
        description: 'Situation cible'
    }),
    __metadata("design:type", String)
], CreateNotificationDto.prototype, "target_situation", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: true,
        description: 'Indique si la notification est globale'
    }),
    __metadata("design:type", Boolean)
], CreateNotificationDto.prototype, "is_global", void 0);
//# sourceMappingURL=create-notification.dto.js.map