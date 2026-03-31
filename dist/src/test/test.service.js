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
let TestService = class TestService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    cleanTopic(name) {
        return name.trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9-_.~%]/g, '');
    }
    async getMatieresByNiveauGroupsAndProf(niveau, specialite, groupes, profAuthId) {
        const niveauDecoded = decodeURIComponent(niveau).trim();
        const specialiteDecoded = specialite && specialite !== 'null'
            ? decodeURIComponent(specialite).trim()
            : null;
        const matieres = await this.prisma.matiere.findMany({
            where: {
                professors_auth_ids: { has: profAuthId },
                situation: { equals: niveauDecoded, mode: 'insensitive' },
                ...(specialiteDecoded
                    ? { specialite: { has: specialiteDecoded } }
                    : {
                        OR: [
                            { specialite: { equals: [] } },
                            { specialite: { equals: null } }
                        ]
                    }),
            },
            include: {
                emploisDuTemps: {
                    where: {
                        professeur: { auth_id: profAuthId }
                    },
                    select: { groupe: true }
                }
            }
        });
        const matieresCommunes = matieres.filter(matiere => {
            const groupesEnseignes = matiere.emploisDuTemps.flatMap(e => e.groupe);
            return groupes.every(g => groupesEnseignes.includes(g));
        });
        return matieresCommunes.map(m => ({
            id: m.id,
            nom_matiere: m.nom_matiere,
        })).sort((a, b) => a.nom_matiere.localeCompare(b.nom_matiere));
    }
    async create(createTestDto, profAuthId) {
        const targetDate = new Date(createTestDto.date);
        const overlappingTest = await this.prisma.test.findFirst({
            where: {
                date: targetDate,
                niveau: createTestDto.niveau,
                specialite: createTestDto.specialite || null,
                groupe: { hasSome: createTestDto.groupe },
                AND: [
                    { heureDebut: { lt: createTestDto.heureFin } },
                    { heureFin: { gt: createTestDto.heureDebut } }
                ]
            },
        });
        if (overlappingTest) {
            throw new common_1.ConflictException(`Conflit d'horaire : Un test (${overlappingTest.titre}) est déjà prévu.`);
        }
        const [prof, matiere] = await Promise.all([
            this.prisma.professeur.findUnique({ where: { auth_id: profAuthId } }),
            this.prisma.matiere.findUnique({ where: { id: createTestDto.matiereId } })
        ]);
        if (!prof || !matiere)
            throw new common_1.NotFoundException("Données introuvables (Prof ou Matière)");
        const senderName = `M. ${prof.nom} ${prof.prenom}`;
        const test = await this.prisma.test.create({
            data: {
                dateAbsence: null,
                titre: createTestDto.titre,
                niveau: createTestDto.niveau,
                specialite: createTestDto.specialite || null,
                type: "Test Normale",
                groupe: createTestDto.groupe,
                matiereId: createTestDto.matiereId,
                date: targetDate,
                heureDebut: createTestDto.heureDebut,
                heureFin: createTestDto.heureFin,
                salle: createTestDto.salle,
                profId: profAuthId,
            }
        });
        const dateFormatted = targetDate.toLocaleDateString('fr-FR', {
            day: 'numeric', month: 'long', year: 'numeric',
        });
        let topic = this.cleanTopic(createTestDto.niveau);
        if (createTestDto.specialite)
            topic += `_${this.cleanTopic(createTestDto.specialite)}`;
        const notificationTitle = `📝 ${test.titre}`;
        const notificationContent = `📚 Module: ${matiere.nom_matiere}\n` +
            `📅 Date: ${dateFormatted}\n` +
            `🕒 Horaire: ${test.heureDebut} à ${test.heureFin}\n` +
            `👤 Par: ${senderName}\n` +
            `📍 Cible: ${test.niveau} ${test.specialite || ''}` +
            `📍 Salle: ${test.salle}\n`;
        const fcmMessage = {
            notification: { title: notificationTitle, body: notificationContent },
            topic: topic,
            data: { type: 'TEST_NOTIFICATION', testId: test.id.toString() },
        };
        try {
            await firebase_config_1.firebaseAdmin.messaging().send(fcmMessage);
            await this.prisma.notification.create({
                data: {
                    title: notificationTitle,
                    content: notificationContent,
                    from: senderName,
                    auth_sender: profAuthId,
                    targetSituation: test.niveau,
                    targetGroup: test.groupe,
                    isGlobal: false,
                }
            });
        }
        catch (error) {
            console.error('FCM/DB Notification Error:', error);
        }
        return test;
    }
    async getEligibleAbsentsForRemplacement(matiereId, dateAbsence, niveau, specialite, groupIds) {
        const targetDate = new Date(dateAbsence);
        const absenceRecords = await this.prisma.absence.findMany({
            where: {
                matiereId: matiereId,
                dateAbsence: targetDate,
                groupe: { in: groupIds },
            },
            select: { absences: true },
        });
        const allAbsentIds = [...new Set(absenceRecords.flatMap((r) => r.absences))];
        if (allAbsentIds.length === 0)
            return [];
        const validJustifs = await this.prisma.justificatif.findMany({
            where: {
                studentAuthId: { in: allAbsentIds },
                status: 'Valide',
                matiereIds: { has: matiereId },
                dateAbsenceDebut: { lte: targetDate },
                dateAbsenceFin: { gte: targetDate },
            },
            select: { studentAuthId: true },
        });
        const eligibleStudentIds = validJustifs.map((j) => j.studentAuthId);
        if (eligibleStudentIds.length === 0)
            return [];
        return await this.prisma.etudiant.findMany({
            where: {
                auth_id: { in: eligibleStudentIds },
                situation: niveau,
                specialite: specialite,
                groupe: { in: groupIds }
            },
        });
    }
    async createRemplacement(dto, profAuthId) {
        const [prof, matiere] = await Promise.all([
            this.prisma.professeur.findUnique({ where: { auth_id: profAuthId } }),
            this.prisma.matiere.findUnique({ where: { id: dto.matiereId } })
        ]);
        const senderName = `M. ${prof?.nom} ${prof?.prenom}`;
        const remplacement = await this.prisma.test.create({
            data: {
                titre: dto.titre,
                type: "Remplacement",
                niveau: dto.niveau,
                specialite: dto.specialite,
                groupe: dto.groupIds.map(Number),
                targetStudentIds: dto.targetStudentIds,
                matiereId: dto.matiereId,
                date: new Date(dto.date),
                dateAbsence: new Date(dto.dateAbsence),
                heureDebut: dto.heureDebut,
                heureFin: dto.heureFin,
                salle: dto.salle,
                profId: profAuthId,
            }
        });
        const dateStr = new Date(dto.date).toLocaleDateString('fr-FR');
        const detailedBody = `📢 Remplacement Test: ${dto.titre}\n` +
            `📚 Module: ${matiere?.nom_matiere}\n` +
            `📅 Date: ${dateStr} \n` +
            `🕒 Horaire: ${dto.heureDebut} à ${dto.heureFin}\n` +
            `📍 Salle: ${dto.salle}\n` +
            `👤 Par: ${senderName}`;
        const fcmMessage = {
            notification: { title: "Remplacement d'Examen", body: detailedBody },
            topic: dto.niveau.replace(/\s+/g, '_'),
            data: { type: 'REMPLACEMENT', testId: remplacement.id.toString() }
        };
        try {
            await firebase_config_1.firebaseAdmin.messaging().send(fcmMessage);
            await this.prisma.notification.create({
                data: {
                    title: "Remplacement d'Examen",
                    content: detailedBody,
                    from: senderName,
                    auth_sender: profAuthId,
                    targetSituation: dto.niveau,
                    targetStudentId: dto.targetStudentIds,
                    isGlobal: false,
                }
            });
        }
        catch (e) {
            console.error("FCM Error", e);
        }
        return remplacement;
    }
};
exports.TestService = TestService;
exports.TestService = TestService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TestService);
//# sourceMappingURL=test.service.js.map