"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const firebase_config_1 = require("../config/firebase.config");
const admin = __importStar(require("firebase-admin"));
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
        const prof = await this.prisma.professeur.findUnique({ where: { auth_id: profAuthId } });
        if (!prof)
            throw new common_1.NotFoundException("Professeur introuvable");
        const matiere = await this.prisma.matiere.findUnique({ where: { id: createTestDto.matiereId } });
        if (!matiere)
            throw new common_1.NotFoundException("Matière introuvable");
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
        const notificationTitle = `📝 ${test.titre}`;
        const notificationContent = `📚 Module: ${matiere.nom_matiere}\n` +
            `📅 Date: ${dateFormatted}\n` +
            `🕒 Horaire: ${test.heureDebut} à ${test.heureFin}\n` +
            `📍 Salle: ${test.salle}\n` +
            `👤 Par: ${senderName}`;
        try {
            const targetStudents = await this.prisma.etudiant.findMany({
                where: {
                    situation: createTestDto.niveau,
                    specialite: createTestDto.specialite || null,
                    groupe: { in: createTestDto.groupe.map(Number) },
                    fcmToken: { not: null }
                },
                select: { fcmToken: true, auth_id: true }
            });
            console.log(`📡 [FCM] جاري إرسال إشعارات مباشرة لـ ${targetStudents.length} طالب مستهدف...`);
            for (const student of targetStudents) {
                if (student.fcmToken) {
                    try {
                        const fcmMessage = {
                            notification: { title: notificationTitle, body: notificationContent },
                            token: student.fcmToken,
                            data: {
                                type: 'TEST_NOTIFICATION',
                                testId: String(test.id)
                            },
                        };
                        await admin.messaging().send(fcmMessage);
                    }
                    catch (fcmError) {
                        console.error(`❌ فشل الإرسال المباشر للطالب ذو المعرف: ${student.auth_id}`);
                    }
                }
            }
            console.log('✅ [FCM] تم الانتهاء من إرسال كافة الإشعارات المباشرة بنجاح!');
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
        catch (dbFcmError) {
            console.error('❌ حدث خطأ أثناء معالجة التوكنات الجماعية:', dbFcmError);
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
        if (!prof || !matiere) {
            throw new common_1.NotFoundException("Professeur ou Matière introuvable.");
        }
        const senderName = `M. ${prof.nom} ${prof.prenom}`;
        const targetDate = new Date(dto.date);
        const overlappingTest = await this.prisma.test.findFirst({
            where: {
                date: targetDate,
                salle: dto.salle,
                AND: [
                    { heureDebut: { lt: dto.heureFin } },
                    { heureFin: { gt: dto.heureDebut } }
                ]
            },
        });
        if (overlappingTest) {
            throw new common_1.ConflictException(`Conflit d'horaire : La salle ${dto.salle} est déjà réservée pour (${overlappingTest.titre}).`);
        }
        const remplacement = await this.prisma.test.create({
            data: {
                titre: dto.titre,
                type: "REMPLACEMENT",
                niveau: dto.niveau,
                specialite: dto.specialite || null,
                groupe: dto.groupIds ? dto.groupIds.map(Number) : [],
                targetStudentIds: dto.targetStudentIds || [],
                matiereId: dto.matiereId,
                date: targetDate,
                dateAbsence: dto.dateAbsence ? new Date(dto.dateAbsence) : null,
                heureDebut: dto.heureDebut,
                heureFin: dto.heureFin,
                salle: dto.salle,
                profId: profAuthId,
            }
        });
        const dateStr = targetDate.toLocaleDateString('fr-FR', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
        const detailedBody = `📢 Remplacement d'Examen (Ciblé): ${dto.titre}\n` +
            `📚 Module: ${matiere.nom_matiere}\n` +
            `📅 Date: ${dateStr} \n` +
            `🕒 Horaire: ${dto.heureDebut} à ${dto.heureFin}\n` +
            `📍 Salle: ${dto.salle}\n` +
            `👤 Par: ${senderName}`;
        if (dto.targetStudentIds && dto.targetStudentIds.length > 0) {
            for (const studentAuthId of dto.targetStudentIds) {
                try {
                    const token = await this.getFcmToken(studentAuthId);
                    if (token) {
                        const fcmMessage = {
                            notification: { title: "Remplacement d'Examen Individuel", body: detailedBody },
                            token: token,
                            data: { type: 'REMPLACEMENT', testId: remplacement.id.toString() }
                        };
                        await firebase_config_1.firebaseAdmin.messaging().send(fcmMessage);
                        console.log(` Notification envoyée avec succès à l'étudiant: ${studentAuthId}`);
                    }
                }
                catch (fcmError) {
                    console.error(`❌ Échec d'envoi FCM pour l'étudiant ${studentAuthId}:`, fcmError);
                }
            }
        }
        try {
            await this.prisma.notification.create({
                data: {
                    title: "Remplacement d'Examen Spécifique",
                    content: detailedBody,
                    from: senderName,
                    auth_sender: profAuthId,
                    targetSituation: dto.niveau,
                    targetStudentId: dto.targetStudentIds,
                    isGlobal: false,
                }
            });
        }
        catch (dbError) {
            console.error("Erreur lors de la sauvegarde de la notification en DB:", dbError);
        }
        return remplacement;
    }
    async getFcmToken(authId) {
        const cleanAuthId = String(authId).trim();
        try {
            const student = await this.prisma.etudiant.findFirst({
                where: {
                    auth_id: cleanAuthId
                },
                select: { fcmToken: true }
            });
            if (student)
                return student.fcmToken;
            const prof = await this.prisma.professeur.findFirst({
                where: {
                    auth_id: cleanAuthId
                },
                select: { fcmToken: true }
            });
            return prof?.fcmToken || null;
        }
        catch (error) {
            console.error("Erreur lors de la récupération du token FCM:", error);
            return null;
        }
    }
};
exports.TestService = TestService;
exports.TestService = TestService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TestService);
//# sourceMappingURL=test.service.js.map