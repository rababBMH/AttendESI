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
exports.UpdateFcmTokenDto = exports.ResetPasswordDto = exports.VerifyOtpDto = exports.SendOtpDto = exports.RefreshTokenDto = exports.authCredentialsDtoemail = exports.forgotPasswordDto = exports.AuthCredentialsDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class AuthCredentialsDto {
    email;
    password;
}
exports.AuthCredentialsDto = AuthCredentialsDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'aaa@esi-sba.dz',
        description: 'email de l\'étudiant'
    }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], AuthCredentialsDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, swagger_1.ApiProperty)({ description: 'mot_de_passe de l\'étudiant au moins 8 caractères' }),
    __metadata("design:type", String)
], AuthCredentialsDto.prototype, "password", void 0);
class forgotPasswordDto {
    email;
}
exports.forgotPasswordDto = forgotPasswordDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'aaa@esi-sba.dz',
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
        example: 'aaa@esi-sba.dz',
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
    (0, class_validator_1.MinLength)(8),
    (0, swagger_1.ApiProperty)({ description: 'mot_de_passe de l\'étudiant au moins 8 caractères ' }),
    __metadata("design:type", String)
], authCredentialsDtoemail.prototype, "password", void 0);
class RefreshTokenDto {
    refresh_token;
}
exports.RefreshTokenDto = RefreshTokenDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        description: 'The refresh token returned from login'
    }),
    __metadata("design:type", String)
], RefreshTokenDto.prototype, "refresh_token", void 0);
class SendOtpDto {
    email;
}
exports.SendOtpDto = SendOtpDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '[email protected]' }),
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SendOtpDto.prototype, "email", void 0);
class VerifyOtpDto {
    email;
    otp;
}
exports.VerifyOtpDto = VerifyOtpDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'aaa@gmail.com', description: 'Email de l\'étudiant' }),
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], VerifyOtpDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.MaxLength)(6),
    (0, class_validator_1.MinLength)(6),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, swagger_1.ApiProperty)({ example: '123456', description: 'OTP recu par email avec 6 chiffres' }),
    __metadata("design:type", String)
], VerifyOtpDto.prototype, "otp", void 0);
class ResetPasswordDto {
    email;
    otp;
    newPassword;
}
exports.ResetPasswordDto = ResetPasswordDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'aaa@gmail.com', description: 'Email de l\'étudiant' }),
    (0, class_validator_1.IsEmail)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ResetPasswordDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.MaxLength)(6),
    (0, class_validator_1.MinLength)(6),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, swagger_1.ApiProperty)({ example: '123456', description: 'OTP recu par email' }),
    __metadata("design:type", String)
], ResetPasswordDto.prototype, "otp", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MinLength)(8),
    (0, swagger_1.ApiProperty)({ example: 'newPassword123!', description: "Nouvelle mot de passe au moins 8 caractères" }),
    __metadata("design:type", String)
], ResetPasswordDto.prototype, "newPassword", void 0);
class UpdateFcmTokenDto {
    fcmToken;
}
exports.UpdateFcmTokenDto = UpdateFcmTokenDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Le token FCM généré par Firebase pour l appareil de l étudiant',
        example: 'fcm_token_xyz_123456...',
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], UpdateFcmTokenDto.prototype, "fcmToken", void 0);
//# sourceMappingURL=create-auth.dto.js.map