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
exports.TestService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const firebase_config_1 = require("../config/firebase.config");
const express_1 = require("express");
let TestService = class TestService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createTestDto) {
        const test = await this.prisma.test.create({
            data: {
                titre: createTestDto.titre,
                niveau: createTestDto.niveau,
                specialite: createTestDto.specialite || null,
                groupe: createTestDto.groupe ? Number(createTestDto.groupe) : null,
                matiereId: createTestDto.matiereId,
                date: new Date(createTestDto.date),
                heureDebut: createTestDto.heureDebut,
                heureFin: createTestDto.heureFin,
                profId: createTestDto.profId,
            },
            include: { matiere: true }
        });
        let topic = createTestDto.niveau.replace(/\s+/g, '_');
        if (createTestDto.specialite)
            topic += `_${createTestDto.specialite}`;
        if (createTestDto.groupe)
            topic += `_G${createTestDto.groupe}`;
        const message = {
            notification: {
                title: `📝 ${test.titre}`,
                body: `Examen de ${test.matiere.nom_matiere} le ${createTestDto.date}`,
            },
            topic: topic,
            data: {
                type: 'TEST_NOTIFICATION',
                matiereId: test.matiereId.toString(),
                testId: test.id.toString(),
            },
        };
        try {
            await firebase_config_1.firebaseAdmin.messaging().send(message);
            console.log('🚀 2. SERVICE LOG: Message envoyé à Firebase avec succès !');
            console.log('🆔 ID du Message:', express_1.response);
        }
        catch (error) {
            console.error('FCM Error:', error);
        }
        return test;
    }
    async findAll() {
        return this.prisma.test.findMany({ include: { matiere: true } });
    }
};
exports.TestService = TestService;
exports.TestService = TestService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TestService);
//# sourceMappingURL=test.service.js.map