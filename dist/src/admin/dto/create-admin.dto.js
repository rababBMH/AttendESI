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
exports.ConfigurerSeuilDto = exports.ExclusionActionDto = exports.SendReplyDto = exports.UpdateScolariteDto = exports.CreateScolariteDto = exports.UpdateProfDto = exports.CreateProfDto = exports.CreateEtudiantDto = exports.UpdateEtudiantDto = exports.ArchiveStudentDto = exports.CreateAdminDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateAdminDto {
}
exports.CreateAdminDto = CreateAdminDto;
class ArchiveStudentDto {
    authId;
}
exports.ArchiveStudentDto = ArchiveStudentDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'user-uuid-123',
        description: 'L\'identifiant unique (auth_id) de l\'étudiant (professeur)'
    }),
    __metadata("design:type", String)
], ArchiveStudentDto.prototype, "authId", void 0);
class UpdateEtudiantDto {
    nom;
    prenom;
    email;
    niveau;
    specialite;
    groupe;
    matricule;
    maladeCr;
    dateNaissance;
    willayaNaiss;
}
exports.UpdateEtudiantDto = UpdateEtudiantDto;
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], UpdateEtudiantDto.prototype, "nom", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], UpdateEtudiantDto.prototype, "prenom", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], UpdateEtudiantDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], UpdateEtudiantDto.prototype, "niveau", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], UpdateEtudiantDto.prototype, "specialite", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", Number)
], UpdateEtudiantDto.prototype, "groupe", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], UpdateEtudiantDto.prototype, "matricule", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", Boolean)
], UpdateEtudiantDto.prototype, "maladeCr", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", Date)
], UpdateEtudiantDto.prototype, "dateNaissance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], UpdateEtudiantDto.prototype, "willayaNaiss", void 0);
class CreateEtudiantDto {
    nom;
    prenom;
    email;
    password;
    niveau;
    specialite;
    groupe;
    matricule;
    maladeCr;
    dateNaissance;
    willayaNaiss;
}
exports.CreateEtudiantDto = CreateEtudiantDto;
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], CreateEtudiantDto.prototype, "nom", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], CreateEtudiantDto.prototype, "prenom", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], CreateEtudiantDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true, description: 'Le nouveau mot de passe (optionnel)' }),
    __metadata("design:type", String)
], CreateEtudiantDto.prototype, "password", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], CreateEtudiantDto.prototype, "niveau", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], CreateEtudiantDto.prototype, "specialite", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", Number)
], CreateEtudiantDto.prototype, "groupe", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], CreateEtudiantDto.prototype, "matricule", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", Boolean)
], CreateEtudiantDto.prototype, "maladeCr", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", Date)
], CreateEtudiantDto.prototype, "dateNaissance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], CreateEtudiantDto.prototype, "willayaNaiss", void 0);
class CreateProfDto {
    nom;
    prenom;
    email;
    password;
    dateNaissance;
    willayaNaiss;
    description;
    modules;
}
exports.CreateProfDto = CreateProfDto;
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], CreateProfDto.prototype, "nom", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], CreateProfDto.prototype, "prenom", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], CreateProfDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true, description: 'Le mot de passe' }),
    __metadata("design:type", String)
], CreateProfDto.prototype, "password", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", Date)
], CreateProfDto.prototype, "dateNaissance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], CreateProfDto.prototype, "willayaNaiss", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], CreateProfDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true, example: ['Architecture', 'IOW'] }),
    __metadata("design:type", Array)
], CreateProfDto.prototype, "modules", void 0);
class UpdateProfDto {
    nom;
    prenom;
    email;
    description;
    date_naissance;
    willaya_naiss;
    modules;
}
exports.UpdateProfDto = UpdateProfDto;
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], UpdateProfDto.prototype, "nom", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], UpdateProfDto.prototype, "prenom", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], UpdateProfDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], UpdateProfDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", Date)
], UpdateProfDto.prototype, "date_naissance", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    __metadata("design:type", String)
], UpdateProfDto.prototype, "willaya_naiss", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        required: false,
        type: [String],
        description: 'Liste des noms des modules affectés à l\'enseignant',
        example: ['Architecture des ordinateurs', 'Réseaux']
    }),
    __metadata("design:type", Array)
], UpdateProfDto.prototype, "modules", void 0);
class CreateScolariteDto {
    nom;
    prenom;
    email;
    password;
    cycle;
}
exports.CreateScolariteDto = CreateScolariteDto;
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateScolariteDto.prototype, "nom", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateScolariteDto.prototype, "prenom", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    (0, class_validator_1.IsEmail)({}, { message: 'Email invalide' }),
    __metadata("design:type", String)
], CreateScolariteDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' }),
    __metadata("design:type", String)
], CreateScolariteDto.prototype, "password", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['preparatoire', 'superieure']),
    __metadata("design:type", String)
], CreateScolariteDto.prototype, "cycle", void 0);
class UpdateScolariteDto {
    nom;
    prenom;
    email;
    cycle;
}
exports.UpdateScolariteDto = UpdateScolariteDto;
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateScolariteDto.prototype, "nom", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateScolariteDto.prototype, "prenom", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], UpdateScolariteDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(['preparatoire', 'superieure']),
    __metadata("design:type", String)
], UpdateScolariteDto.prototype, "cycle", void 0);
class SendReplyDto {
    targetAuthId;
    titre;
    message;
}
exports.SendReplyDto = SendReplyDto;
__decorate([
    (0, swagger_1.ApiProperty)({ required: true, description: 'L\'identifiant unique (auth_id) de la cible (étudiant ou professeur)' }),
    __metadata("design:type", String)
], SendReplyDto.prototype, "targetAuthId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true, description: 'Le titre de la notification' }),
    __metadata("design:type", String)
], SendReplyDto.prototype, "titre", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: true, description: 'Le message de la notification' }),
    __metadata("design:type", String)
], SendReplyDto.prototype, "message", void 0);
class ExclusionActionDto {
    studentAuthId;
    matiereId;
}
exports.ExclusionActionDto = ExclusionActionDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '86f2911a-5e60-4e44-b89e-3b7165378c60',
        description: 'ID Auth de l étudiant'
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ExclusionActionDto.prototype, "studentAuthId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 12,
        description: 'ID de la matière concernée'
    }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Number)
], ExclusionActionDto.prototype, "matiereId", void 0);
class ConfigurerSeuilDto {
    seuil;
    methode;
}
exports.ConfigurerSeuilDto = ConfigurerSeuilDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Le nombre maximal d\'absences autorisé avant l\'exclusion',
        example: 3
    }),
    __metadata("design:type", Number)
], ConfigurerSeuilDto.prototype, "seuil", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'true = Absences justifiées + non justifiées | false = Uniquement non justifiées',
        example: true
    }),
    __metadata("design:type", Boolean)
], ConfigurerSeuilDto.prototype, "methode", void 0);
//# sourceMappingURL=create-admin.dto.js.map