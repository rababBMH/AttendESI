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
exports.AbsenceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const ExcelJS = __importStar(require("exceljs"));
let AbsenceService = class AbsenceService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAccueil(authId) {
        const student = await this.prisma.etudiant.findUnique({
            where: { auth_id: authId },
            select: {
                nom: true,
                prenom: true,
                groupe: true,
                situation: true,
                specialite: true,
            },
        });
        if (!student)
            throw new common_1.NotFoundException('Étudiant non trouvé');
        const today = new Date();
        const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
        const mois = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
        const dateFormatted = `${jours[today.getDay()]}, ${today.getDate()} ${mois[today.getMonth()]}`;
        const [allMatieres, absences, justificatifs, exclusionRecords] = await Promise.all([
            this.prisma.matiere.findMany({
                where: {
                    situation: student.situation,
                    OR: [
                        { specialite: { has: student.specialite } },
                        { specialite: { isEmpty: true } }
                    ]
                }
            }),
            this.prisma.absence.findMany({
                where: { absences: { has: authId } }
            }),
            this.prisma.justificatif.findMany({
                where: {
                    studentAuthId: authId,
                    status: 'Valide'
                }
            }),
            this.prisma.exclusionRecord.findMany({
                where: { studentAuthId: authId }
            })
        ]);
        const taux_absence_par_module = allMatieres.map((matiere) => {
            const absencesMatiere = absences.filter((a) => a.matiereId === matiere.id);
            const absencesJustifieesRecords = absencesMatiere.filter(absRecord => {
                return justificatifs.some(j => {
                    const dateAbs = new Date(absRecord.dateAbsence);
                    const debut = new Date(j.dateAbsenceDebut);
                    const fin = new Date(j.dateAbsenceFin);
                    const isWithinRange = dateAbs >= debut && dateAbs <= fin;
                    const isMatiereIncluded = j.matiereIds.includes(matiere.id);
                    return isWithinRange && isMatiereIncluded;
                });
            });
            const totalAbsences = absencesMatiere.length;
            const absencesJustifiees = absencesJustifieesRecords.length;
            const absencesNonJustifiees = totalAbsences - absencesJustifiees;
            const recordMatiere = exclusionRecords.find(r => r.matiereId === matiere.id);
            const isExclus = recordMatiere?.status === 'EXCLU';
            const totalSeancesMatiere = 5;
            return {
                matiereId: matiere.id,
                matiere: matiere.nom_matiere,
                total_absences: totalAbsences,
                absences_justifiees: absencesJustifiees,
                taux_total: Math.round((absencesNonJustifiees / totalSeancesMatiere) * 100),
                taux_justifie: Math.round((absencesJustifiees / totalSeancesMatiere) * 100),
                is_exclus: isExclus,
                status_exclusion: recordMatiere?.status ?? "AUCUN"
            };
        });
        return {
            etudiant: {
                nom: student.nom,
                prenom: student.prenom,
                groupe: student.groupe,
                specialite: student.specialite,
            },
            date_aujourdhui: dateFormatted,
            taux_absence_par_module,
        };
    }
    async getNiveaux(profAuthId) {
        const matieres = await this.prisma.matiere.findMany({
            where: {
                professors_auth_ids: {
                    has: profAuthId,
                },
            },
            select: {
                situation: true,
            },
        });
        const niveauxUniques = new Set();
        matieres.forEach(m => {
            if (m.situation && m.situation.trim() !== "") {
                niveauxUniques.add(m.situation.trim());
            }
        });
        const result = Array.from(niveauxUniques).sort();
        console.log('Liste des niveaux (Situations) pour le prof:', result);
        return result;
    }
    async getOnlyExistingSpecialites() {
        const allMatieres = await this.prisma.matiere.findMany({
            select: {
                specialite: true,
            },
        });
        const specialitesUniques = new Set();
        allMatieres.forEach((m) => {
            const specData = m.specialite;
            if (Array.isArray(specData)) {
                specData.forEach((s) => {
                    if (typeof s === 'string' && s.trim() !== "" && s.trim().toLowerCase() !== "tronc commun") {
                        specialitesUniques.add(s.trim());
                    }
                });
            }
            else if (typeof specData === 'string' && specData.trim() !== "" && specData.trim().toLowerCase() !== "tronc commun") {
                specialitesUniques.add(specData.trim());
            }
        });
        return Array.from(specialitesUniques).sort();
    }
    async getGroupesByNiveau(niveau, profAuthId, specialite) {
        const niveauDecoded = decodeURIComponent(niveau).trim();
        const specialiteDecoded = specialite ? decodeURIComponent(specialite).trim() : null;
        const emploiRecords = await this.prisma.emploi_du_temps.findMany({
            where: {
                professeur: {
                    auth_id: profAuthId
                },
                situation: {
                    equals: niveauDecoded,
                    mode: 'insensitive',
                },
                specialite: specialiteDecoded
                    ? { equals: specialiteDecoded, mode: 'insensitive' }
                    : { equals: null },
            },
            select: {
                groupe: true,
            },
        });
        const uniqueGroupes = [
            ...new Set(emploiRecords.flatMap((record) => record.groupe)),
        ]
            .map(g => Number(g))
            .filter(g => !isNaN(g))
            .sort((a, b) => a - b);
        console.log(`Groupes trouvés pour le prof ${profAuthId}:`, uniqueGroupes);
        return uniqueGroupes;
    }
    async getMatieresByNiveauGroupAndProf(niveau, specialite, groupe, profAuthId) {
        const niveauDecoded = decodeURIComponent(niveau).trim();
        const specialiteDecoded = specialite ? decodeURIComponent(specialite).trim() : null;
        return await this.prisma.matiere.findMany({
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
                emploisDuTemps: {
                    some: {
                        groupe: { has: groupe },
                    }
                }
            },
            select: { id: true, nom_matiere: true },
            distinct: ['id'],
            orderBy: { nom_matiere: 'asc' },
        });
    }
    async getEtudiantsAppel(niveau, specialite, groupe, matiereId) {
        try {
            const niveauDecoded = decodeURIComponent(niveau).trim();
            const specialiteDecoded = specialite ? decodeURIComponent(specialite).trim() : null;
            const excludedRecords = await this.prisma.exclusionRecord.findMany({
                where: {
                    matiereId: Number(matiereId),
                    status: 'EXCLU'
                },
                select: { studentAuthId: true }
            });
            const idsToExclude = excludedRecords.map(ex => ex.studentAuthId);
            return await this.prisma.etudiant.findMany({
                where: {
                    situation: {
                        equals: niveauDecoded,
                        mode: 'insensitive'
                    },
                    specialite: specialiteDecoded
                        ? { equals: specialiteDecoded, mode: 'insensitive' }
                        : null,
                    groupe: Number(groupe),
                    auth_id: {
                        notIn: idsToExclude
                    }
                },
                select: {
                    nom: true,
                    prenom: true,
                    auth_id: true,
                    specialite: true,
                    situation: true,
                    groupe: true,
                    matricule: true,
                },
                orderBy: [
                    { nom: 'asc' },
                    { prenom: 'asc' }
                ],
            });
        }
        catch (error) {
            console.error("Erreur lors de la récupération de la liste d'appel:", error);
            throw error;
        }
    }
    async enregistrerAppelGlobal(matiereId, dateStr, absents, presents, groupe, niveau, specialite, profAuthId, heureDebut) {
        const dateAbsence = new Date(dateStr);
        const totalAppel = absents.length + presents.length;
        const countEtudiantsGroupe = await this.prisma.etudiant.count({
            where: {
                AND: [
                    { situation: niveau },
                    { specialite: specialite },
                    { groupe: groupe }
                ]
            }
        });
        if (totalAppel < countEtudiantsGroupe) {
            console.warn(`Attention: Seuls ${totalAppel} étudiants sur ${countEtudiantsGroupe} ont été marqués.`);
        }
        const duplicats = absents.filter(id => presents.includes(id));
        if (duplicats.length > 0) {
            throw new common_1.BadRequestException('Un étudiant ne peut pas être à la fois présent et absent');
        }
        return await this.prisma.absence.create({
            data: {
                matiereId: matiereId,
                dateAbsence: dateAbsence,
                absences: absents,
                presences: presents,
                situation: niveau,
                groupe: groupe,
                specialite: specialite,
                profAuthId: profAuthId,
                heureDebut: heureDebut,
            }
        });
    }
    async genererSessionQRCode(matiereId, groupe, niveau, specialite, profAuthId, heureDebut) {
        const etudiantsDuGroupe = await this.prisma.etudiant.findMany({
            where: { situation: niveau, specialite, groupe },
            select: { auth_id: true }
        });
        const tousLesAuthIds = etudiantsDuGroupe.map(e => e.auth_id);
        const nouvelleSeance = await this.prisma.absence.create({
            data: {
                matiereId,
                dateAbsence: new Date(),
                absences: tousLesAuthIds,
                presences: [],
                situation: niveau,
                groupe,
                specialite,
                profAuthId,
                heureDebut,
                typeSeance: "Séance normal",
            }
        });
        return {
            message: "Session QR Code créée avec succès",
            seanceId: nouvelleSeance.id,
        };
    }
    async scannerQRCodeEtudiant(seanceId, studentAuthId) {
        const seance = await this.prisma.absence.findUnique({
            where: { id: seanceId }
        });
        if (!seance) {
            throw new common_1.NotFoundException("Session de présence introuvable ou expirée.");
        }
        const maintenant = new Date().getTime();
        const tempsCreation = new Date(seance.dateAbsence).getTime();
        const differenceEnSecondes = (maintenant - tempsCreation) / 1000;
        if (differenceEnSecondes > 50) {
            throw new common_1.BadRequestException("Le code QR a expiré (limite de 50 secondes dépassée).");
        }
        if (seance.presences.includes(studentAuthId)) {
            return { success: true, message: "Vous êtes déjà marqué présent." };
        }
        if (!seance.absences.includes(studentAuthId)) {
            throw new common_1.BadRequestException("Vous n'appartenez pas à ce groupe !");
        }
        const nouvellesAbsences = seance.absences.filter(id => id !== studentAuthId);
        const nouvellesPresences = [...seance.presences, studentAuthId];
        await this.prisma.absence.update({
            where: { id: seanceId },
            data: {
                absences: nouvellesAbsences,
                presences: nouvellesPresences
            }
        });
        return { success: true, message: "Votre présence a été enregistrée avec succès !" };
    }
    async getListePourModification(matiereId, dateStr, niveau, specialite, groupe, heureDebut) {
        const startDate = new Date(dateStr);
        startDate.setUTCHours(0, 0, 0, 0);
        const endDate = new Date(dateStr);
        endDate.setUTCHours(23, 59, 59, 999);
        const registre = await this.prisma.absence.findFirst({
            where: {
                matiereId: Number(matiereId),
                groupe: Number(groupe),
                situation: niveau,
                specialite: specialite,
                heureDebut: heureDebut,
                dateAbsence: {
                    gte: startDate,
                    lte: endDate
                }
            }
        });
        if (!registre) {
            console.log(`Aucun registre d'absence trouvé pour le groupe ${groupe} le ${dateStr}`);
            return [];
        }
        const etudiants = await this.prisma.etudiant.findMany({
            where: {
                situation: niveau,
                specialite: specialite,
                groupe: Number(groupe)
            },
            select: { auth_id: true, nom: true, prenom: true, matricule: true }
        });
        return etudiants.map(etudiant => {
            const isAbsent = registre.absences.some(id => String(id) === String(etudiant.auth_id));
            const isPresent = registre.presences.some(id => String(id) === String(etudiant.auth_id));
            return {
                authId: etudiant.auth_id,
                nomComplet: `${etudiant.nom} ${etudiant.prenom}`,
                status: isAbsent ? 'A' : (isPresent ? 'P' : 'INDEFINI'),
                matricule: etudiant.matricule
            };
        });
    }
    async ModifierAppel(dto) {
        const dateObj = new Date(dto.dateStr);
        dateObj.setUTCHours(0, 0, 0, 0);
        return await this.prisma.absence.update({
            where: {
                matiereId_dateAbsence_groupe_situation_specialite_heureDebut: {
                    matiereId: dto.matiereId,
                    dateAbsence: dateObj,
                    groupe: dto.groupe,
                    situation: dto.niveau,
                    specialite: dto.specialite,
                    heureDebut: dto.heureDebut
                }
            },
            data: {
                absences: dto.absents,
                presences: dto.presents,
            }
        });
    }
    async getEtudiantsAvecStatistiques(niveau, groupe, matiereId, specialite) {
        const groupeInt = Number(groupe);
        const matiereIdInt = Number(matiereId);
        const etudiants = await this.prisma.etudiant.findMany({
            where: {
                situation: niveau,
                specialite: specialite,
                groupe: groupeInt,
            },
            select: { auth_id: true, nom: true, prenom: true, maladeCr: true, matricule: true }
        });
        const allAbsenceRecords = await this.prisma.absence.findMany({
            where: {
                matiereId: matiereId,
                groupe: groupe,
                situation: niveau,
                specialite: specialite
            }
        });
        const totalSessionsCount = allAbsenceRecords.length;
        const validJustificatifs = await this.prisma.justificatif.findMany({
            where: {
                status: 'Valide',
                matiereIds: { has: matiereId }
            }
        });
        return etudiants.map(student => {
            const sessionsOùIlEstAbsent = allAbsenceRecords.filter(record => record.absences.includes(student.auth_id));
            const absencesJustifieesCount = sessionsOùIlEstAbsent.filter(session => {
                const dateAbsence = new Date(session.dateAbsence);
                return validJustificatifs.some(j => {
                    const debut = new Date(j.dateAbsenceDebut);
                    const fin = new Date(j.dateAbsenceFin);
                    return (j.studentAuthId === student.auth_id &&
                        dateAbsence >= debut &&
                        dateAbsence <= fin);
                });
            }).length;
            return {
                nomComplet: `${student.nom} ${student.prenom}`,
                authId: student.auth_id,
                matricule: student.matricule,
                maladeCr: student.maladeCr,
                totalAbsences: sessionsOùIlEstAbsent.length,
                totalPresences: totalSessionsCount - sessionsOùIlEstAbsent.length,
                absencesJustifiees: absencesJustifieesCount,
                absencesNonJustifiees: sessionsOùIlEstAbsent.length - absencesJustifieesCount
            };
        });
    }
    async exportStatsToExcel(niveau, specialite, groupe, matiereId, res) {
        const groupeInt = Number(groupe);
        const matiereIdInt = Number(matiereId);
        const data = await this.getEtudiantsAvecStatistiques(niveau, groupeInt, matiereIdInt, specialite);
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Statistiques Présence');
        worksheet.columns = [
            { header: 'ID Auth', key: 'authId', width: 25 },
            { header: 'Nom Complet', key: 'nomComplet', width: 30 },
            { header: 'avoirMaladieCronique', key: 'maladeCr', width: 20 },
            { header: 'Présences', key: 'totalPresences', width: 12 },
            { header: 'Absences Total', key: 'totalAbsences', width: 15 },
            { header: 'Justifiées', key: 'absencesJustifiees', width: 15 },
            { header: 'Non Justifiées', key: 'absencesNonJustifiees', width: 15 },
            { header: 'Matricule', key: 'matricule', width: 15 }
        ];
        worksheet.addRows(data);
        worksheet.getRow(1).font = { bold: true };
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFD3D3D3' }
        };
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=Stats_${niveau}_G${groupeInt}.xlsx`);
        await workbook.xlsx.write(res);
        res.end();
    }
    async checkStudentAssiduiteAlerts(studentAuthId) {
        const student = await this.prisma.etudiant.findUnique({
            where: { auth_id: studentAuthId },
            select: { situation: true, specialite: true }
        });
        if (!student)
            throw new common_1.NotFoundException('Étudiant non trouvé');
        const matieres = await this.prisma.matiere.findMany({
            where: {
                situation: student.situation,
                specialite: student.specialite ? { has: student.specialite } : undefined
            },
            select: { id: true, nom_matiere: true, nombre_exclus: true, Methode_calcule: true }
        });
        const exclusions = await this.prisma.exclusionRecord.findMany({
            where: { studentAuthId: studentAuthId, status: 'EXCLU' },
            select: { matiereId: true }
        });
        const excludedMatiereIds = new Set(exclusions.map(e => e.matiereId));
        for (const matiere of matieres) {
            if (excludedMatiereIds.has(matiere.id))
                continue;
            const totalAbsencesCount = await this.prisma.absence.count({
                where: {
                    matiereId: matiere.id,
                    situation: student.situation,
                    specialite: student.specialite ? student.specialite : null,
                    absences: { has: studentAuthId },
                    typeSeance: "Séance normal"
                }
            });
            let finalAbsenceCount = totalAbsencesCount;
            if (!matiere.Methode_calcule) {
                const justificatifsAcceptes = await this.prisma.justificatif.findMany({
                    where: {
                        studentAuthId: studentAuthId,
                        status: 'ACCEPTE',
                        matiereIds: { has: matiere.id }
                    },
                    select: { dateAbsenceDebut: true, dateAbsenceFin: true }
                });
                let justifiedCount = 0;
                for (const justif of justificatifsAcceptes) {
                    const countJustifiedSessions = await this.prisma.absence.count({
                        where: {
                            matiereId: matiere.id,
                            situation: student.situation,
                            specialite: student.specialite ? student.specialite : null,
                            absences: { has: studentAuthId },
                            typeSeance: "Séance normal",
                            dateAbsence: { gte: justif.dateAbsenceDebut, lte: justif.dateAbsenceFin }
                        }
                    });
                    justifiedCount += countJustifiedSessions;
                }
                finalAbsenceCount = Math.max(0, totalAbsencesCount - justifiedCount);
            }
            const alertThreshold = matiere.nombre_exclus - 1;
            if (finalAbsenceCount >= alertThreshold) {
                const existingAlert = await this.prisma.attendanceAlert.findFirst({
                    where: {
                        studentAuthId: studentAuthId,
                        matiereId: matiere.id,
                        absenceCount: finalAbsenceCount
                    }
                });
                if (!existingAlert) {
                    await this.prisma.attendanceAlert.create({
                        data: {
                            studentAuthId: studentAuthId,
                            matiereId: matiere.id,
                            absenceCount: finalAbsenceCount,
                            isRead: false
                        }
                    });
                }
            }
        }
        const activeAlerts = await this.prisma.attendanceAlert.findMany({
            where: {
                studentAuthId: studentAuthId,
                isRead: false
            },
            include: {
                matiere: true
            }
        });
        return activeAlerts.map(alert => {
            const mat = matieres.find(m => m.id === alert.matiereId);
            return {
                alertId: alert.id,
                matiereName: mat?.nom_matiere || "Module",
                currentAbsences: alert.absenceCount,
                maxAllowed: mat?.nombre_exclus || 5,
                message: `Attention : vous avez atteint ${alert.absenceCount} absences. Risk d'exclusion.`
            };
        });
    }
    async markAlertAsRead(alertId) {
        return await this.prisma.attendanceAlert.update({
            where: { id: alertId },
            data: { isRead: true }
        });
    }
};
exports.AbsenceService = AbsenceService;
exports.AbsenceService = AbsenceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AbsenceService);
//# sourceMappingURL=absence.service.js.map