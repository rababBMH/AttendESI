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
exports.authCredentialsDtoemail = exports.forgotPasswordDto = exports.AuthCredentialsDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class AuthCredentialsDto {
    n_inscription;
    password;
}
exports.AuthCredentialsDto = AuthCredentialsDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '123456346518',
        description: 'numéro d\'inscription de l\'étudiant avec 12 chiffres'
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MinLength)(12),
    (0, class_validator_1.MaxLength)(12),
    __metadata("design:type", String)
], AuthCredentialsDto.prototype, "n_inscription", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, swagger_1.ApiProperty)({ description: 'mot_de_passe de l\'étudiant' }),
    __metadata("design:type", String)
], AuthCredentialsDto.prototype, "password", void 0);
class forgotPasswordDto {
    email;
}
exports.forgotPasswordDto = forgotPasswordDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'user@esi-sba.dz',
        description: 'email de l\'étudiant dont on veut réinitialiser le mot de passe'
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], forgotPasswordDto.prototype, "email", void 0);
class authCredentialsDtoemail {
    email;
    password;
}
exports.authCredentialsDtoemail = authCredentialsDtoemail;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'user@esi-sba.dz',
        description: 'email de l\'enseignant/admin/scolarite '
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MinLength)(12),
    (0, class_validator_1.MaxLength)(12),
    __metadata("design:type", String)
], authCredentialsDtoemail.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, swagger_1.ApiProperty)({ description: 'mot_de_passe de l\'étudiant' }),
    __metadata("design:type", String)
], authCredentialsDtoemail.prototype, "password", void 0);
//# sourceMappingURL=create-auth.dto.js.map