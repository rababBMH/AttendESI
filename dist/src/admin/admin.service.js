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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const XLSX = __importStar(require("xlsx"));
const prisma_service_1 = require("../prisma.service");
const supabase_js_1 = require("@supabase/supabase-js");
const firebase_config_1 = require("../config/firebase.config");
const supabaseAdmin = (0, supabase_js_1.createClient)(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
let AdminService = class AdminService {
    prisma;
    supabaseAdmin;
    constructor(prisma) {
        this.prisma = prisma;
        this.supabaseAdmin = (0, supabase_js_1.createClient)(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    }
    async getAbsencesByModules(niveau, specialite) {
        const last7Days = new Date();
        last7Days.setDate(last7Days.getDate() - 7);
        last7Days.setHours(0, 0, 0, 0);
        const modules = await this.prisma.matiere.findMany({
            where: {
                situation: niveau,
                specialite: specialite ? { has: specialite } : undefined,
            },
            include: {
                absences: {
                    where: {
                        dateAbsence: { gte: last7Days },
                        typeSeance: "Séance normal",
                    },
                },
            },
        });
        const totalStudentsInCohort = await this.prisma.etudiant.count({
            where: { situation: niveau, specialite: specialite }
        });
        const results = await Promise.all(modules.map(async (m) => {
            const excludedCount = await this.prisma.exclusionRecord.count({
                where: { matiereId: m.id, status: "EXCLU" }
            });
            const activeStudents = totalStudentsInCohort - excludedCount;
            const groups = [...new Set(m.absences.map(a => a.groupe))];
            const sessionsPerGroup = groups.length > 0 ? m.absences.length / groups.length : 0;
            const totalAttendanceOpportunities = activeStudents * sessionsPerGroup;
            const totalAbsences = m.absences.reduce((sum, rec) => sum + (rec.absences?.length || 0), 0);
            let percentage = 0;
            if (totalAttendanceOpportunities > 0 && totalAbsences <= totalAttendanceOpportunities) {
                percentage = (totalAbsences / totalAttendanceOpportunities) * 100;
            }
            else if (totalAbsences > totalAttendanceOpportunities && totalAttendanceOpportunities > 0) {
                percentage = 100;
            }
            return {
                module: m.nom_matiere,
                percentage: parseFloat(percentage.toFixed(2)),
                activeStudents: activeStudents
            };
        }));
        return results;
    }
    async getAvailableNiveaux() {
        const niveaus = await this.prisma.matiere.findMany({
            distinct: ['situation'],
            select: { situation: true },
        });
        return niveaus.map(n => n.situation);
    }
    async getAvailableSpecialites() {
        const matieres = await this.prisma.matiere.findMany({
            select: { specialite: true },
        });
        const allSpecs = matieres.flatMap(m => m.specialite);
        const uniqueSpecs = [...new Set(allSpecs)];
        return uniqueSpecs.filter(spec => spec !== null);
    }
    async getDashboardData(niveau = '1CPI', specialite = null) {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
        const yesterdayStart = new Date(todayStart);
        yesterdayStart.setDate(yesterdayStart.getDate() - 1);
        const yesterdayEnd = new Date(todayEnd);
        yesterdayEnd.setDate(yesterdayEnd.getDate() - 1);
        const formattedDate = todayStart.toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
        const [absTodayRecs, absYesterdayRecs, totalChronic, allMatieresGlobal, allApprovedJustifsGlobal, allExcludedRecordsGlobal] = await Promise.all([
            this.prisma.absence.findMany({
                where: { dateAbsence: { gte: todayStart, lte: todayEnd }, typeSeance: "Séance normal" },
                select: { absences: true }
            }),
            this.prisma.absence.findMany({
                where: { dateAbsence: { gte: yesterdayStart, lte: yesterdayEnd }, typeSeance: "Séance normal" },
                select: { absences: true }
            }),
            this.prisma.etudiant.count({ where: { maladeCr: true } }),
            this.prisma.matiere.findMany({
                include: { absences: { where: { typeSeance: "Séance normal" } } },
            }),
            this.prisma.justificatif.findMany({
                where: { status: 'ACCEPTE' }
            }),
            this.prisma.exclusionRecord.findMany({
                where: { status: "EXCLU" },
                select: { studentAuthId: true, matiereId: true }
            })
        ]);
        const countToday = absTodayRecs.reduce((sum, r) => sum + (r.absences?.length || 0), 0);
        const countYesterday = absYesterdayRecs.reduce((sum, r) => sum + (r.absences?.length || 0), 0);
        let trendPercentage = "0%";
        let isUp = countToday >= countYesterday;
        if (countToday === 0 && countYesterday === 0) {
            trendPercentage = "0%";
            isUp = false;
        }
        else if (countToday === 0 && countYesterday > 0) {
            trendPercentage = "100%";
            isUp = false;
        }
        else if (countYesterday > 0) {
            const diff = Math.abs(countToday - countYesterday);
            const rawPercentage = Math.round((diff / countYesterday) * 100);
            trendPercentage = `${rawPercentage}%`;
        }
        else if (countToday > 0 && countYesterday === 0) {
            trendPercentage = "100%";
            isUp = true;
        }
        let nearExclusionCount = 0;
        const excludedMap = new Set(allExcludedRecordsGlobal.map(e => `${e.studentAuthId}_${e.matiereId}`));
        for (const m of allMatieresGlobal) {
            const studentAbsenceMap = {};
            const mJustifs = allApprovedJustifsGlobal.filter(j => j.matiereIds.includes(m.id));
            m.absences.forEach((rec) => {
                const timeAbsence = new Date(rec.dateAbsence).getTime();
                rec.absences.forEach((studentId) => {
                    if (!excludedMap.has(`${studentId}_${m.id}`)) {
                        const hasValidJustification = mJustifs.some(j => {
                            const startJustif = new Date(j.dateAbsenceDebut).getTime();
                            const endJustif = new Date(j.dateAbsenceFin).getTime();
                            return j.studentAuthId === studentId && timeAbsence >= startJustif && timeAbsence <= endJustif;
                        });
                        if (m.Methode_calcule || !hasValidJustification) {
                            studentAbsenceMap[studentId] = (studentAbsenceMap[studentId] || 0) + 1;
                        }
                    }
                });
            });
            Object.values(studentAbsenceMap).forEach((count) => {
                if (count >= m.nombre_exclus - 1 && count < m.nombre_exclus) {
                    nearExclusionCount++;
                }
            });
        }
        const allAttendanceRecords = await this.prisma.absence.findMany({
            where: { typeSeance: "Séance normal" },
            select: { absences: true, presences: true }
        });
        let totalAbsencesCount = 0;
        let totalPresencesCount = 0;
        allAttendanceRecords.forEach(rec => {
            totalAbsencesCount += rec.absences?.length || 0;
            totalPresencesCount += rec.presences?.length || 0;
        });
        const totalCheckIns = totalAbsencesCount + totalPresencesCount;
        let globalRate = "0.0%";
        if (totalCheckIns > 0) {
            globalRate = ((totalAbsencesCount / totalCheckIns) * 100).toFixed(1) + "%";
        }
        const chartData = await this.getAbsencesByModules(niveau, specialite);
        return {
            stats: {
                currentDate: formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1),
                absencesToday: countToday,
                absencesTrend: {
                    percentage: trendPercentage,
                    isUp: isUp,
                },
                chronicDiseases: totalChronic,
                procheExclusion: nearExclusionCount,
                globalRate: globalRate,
            },
            chart: chartData,
        };
    }
    async getOrderedStudents() {
        const students = await this.prisma.etudiant.findMany({
            orderBy: [
                { situation: 'asc' },
                { nom: 'asc' },
            ],
            select: {
                nom: true,
                prenom: true,
                email: true,
                situation: true,
                specialite: true,
                groupe: true,
                matricule: true,
                auth_id: true,
                maladeCr: true,
                date_naissance: true,
                willaya_naiss: true,
            },
        });
        return students.map((s) => ({
            nom: s.nom,
            prenom: s.prenom,
            fullName: `${s.nom} ${s.prenom}`,
            email: s.email,
            niveau: s.situation,
            specialite: s.specialite || '-',
            groupe: s.groupe,
            matricule: s.matricule,
            authId: s.auth_id,
            maladieCr: s.maladeCr,
            date_naissance: s.date_naissance,
            willaya_naiss: s.willaya_naiss,
        }));
    }
    async archiveStudent(authId) {
        return await this.prisma.$transaction(async (tx) => {
            const student = await tx.etudiant.findUnique({
                where: { auth_id: authId },
            });
            if (!student)
                throw new Error("Étudiant non trouvé");
            const archived = await tx.archive.create({
                data: {
                    nom: student.nom,
                    prenom: student.prenom,
                    email: student.email,
                    matricule: student.matricule,
                    situation: student.situation,
                    specialite: student.specialite,
                    groupe: student.groupe,
                    dateArchived: new Date(),
                    authId: student.auth_id,
                    maladeCr: student.maladeCr,
                    date_naissance: student.date_naissance,
                    willaya_naiss: student.willaya_naiss,
                    commune: student.commune,
                },
            });
            await tx.etudiant.delete({
                where: { auth_id: authId },
            });
            return archived;
        });
    }
    async getArchivedList() {
        const archives = await this.prisma.archive.findMany({
            orderBy: { dateArchived: 'desc' },
        });
        return archives.map(a => ({
            authId: a.authId,
            nom: a.nom,
            prenom: a.prenom,
            fullName: `${a.nom} ${a.prenom}`,
            niveau: a.situation,
            matricule: a.matricule,
            email: a.email,
            specialite: a.specialite,
            groupe: a.groupe,
            maladieCr: a.maladeCr,
            date_naissance: a.date_naissance,
            willaya_naiss: a.willaya_naiss,
        }));
    }
    async restoreStudent(authId) {
        return await this.prisma.$transaction(async (tx) => {
            const archivedStudent = await tx.archive.findUnique({
                where: { authId: authId },
            });
            if (!archivedStudent) {
                throw new Error("Étudiant non trouvé dans l'archive");
            }
            const restored = await tx.etudiant.create({
                data: {
                    nom: archivedStudent.nom,
                    prenom: archivedStudent.prenom,
                    email: archivedStudent.email,
                    matricule: archivedStudent.matricule,
                    situation: archivedStudent.situation,
                    specialite: archivedStudent.specialite,
                    groupe: archivedStudent.groupe,
                    maladeCr: archivedStudent.maladeCr || false,
                    role: "ETUDIANT",
                    section: archivedStudent.section || "A",
                    willaya_naiss: archivedStudent.willaya_naiss || "Unknown",
                    commune: archivedStudent.commune || "Unknown",
                    date_naissance: archivedStudent.date_naissance || new Date(),
                    auth_id: archivedStudent.authId,
                },
            });
            await tx.archive.delete({
                where: { authId: authId },
            });
            return restored;
        });
    }
    async updateEtudiantWithPassword(authId, updateData) {
        return await this.prisma.etudiant.update({
            where: { auth_id: authId },
            data: {
                nom: updateData.nom,
                prenom: updateData.prenom,
                email: updateData.email,
                situation: updateData.niveau,
                specialite: updateData.specialite,
                groupe: updateData.groupe,
                matricule: updateData.matricule,
                maladeCr: updateData.maladeCr,
                date_naissance: updateData.dateNaissance,
                willaya_naiss: updateData.willayaNaiss
            }
        });
    }
    async updateEtudiantArchivees(authId, updateData) {
        if (updateData.password) {
            await supabaseAdmin.auth.admin.updateUserById(authId, { password: updateData.password });
        }
        return await this.prisma.archive.update({
            where: { authId: authId },
            data: {
                nom: updateData.nom,
                prenom: updateData.prenom,
                email: updateData.email,
                situation: updateData.niveau,
                specialite: updateData.specialite,
                groupe: updateData.groupe,
                matricule: updateData.matricule,
                maladeCr: updateData.maladeCr,
                date_naissance: updateData.dateNaissance,
                willaya_naiss: updateData.willayaNaiss
            }
        });
    }
    async createEtudiant(data) {
        return await this.prisma.$transaction(async (tx) => {
            const { data: authUser, error: authError } = await this.supabaseAdmin.auth.admin.createUser({
                email: data.email,
                password: data.password,
                email_confirm: true,
                user_metadata: { role: 'ETUDIANT' }
            });
            if (authError)
                throw new Error(`Erreur Supabase: ${authError.message}`);
            const student = await tx.etudiant.create({
                data: {
                    auth_id: authUser.user.id,
                    nom: data.nom,
                    prenom: data.prenom,
                    email: data.email,
                    matricule: data.matricule,
                    situation: data.niveau,
                    specialite: data.specialite,
                    groupe: data.groupe,
                    maladeCr: data.maladeCr || false,
                    willaya_naiss: data.willayaNaiss || "Unknown",
                    date_naissance: data.dateNaissance ? new Date(data.dateNaissance) : new Date(),
                    etablissement: "ESI-SBA",
                    commune: "Unknown",
                    role: 'ETUDIANT',
                    section: 'A',
                },
            });
            return student;
        });
    }
    async getAllEnseignantsWithModules() {
        const enseignants = await this.prisma.professeur.findMany({
            orderBy: { nom: 'asc' }
        });
        const results = await Promise.all(enseignants.map(async (prof) => {
            const matieres = await this.prisma.matiere.findMany({
                where: {
                    professors_auth_ids: {
                        has: prof.auth_id,
                    },
                },
                select: { nom_matiere: true },
            });
            return {
                ...prof,
                fullname: `${prof.nom} ${prof.prenom}`,
                modules: matieres.map((m) => m.nom_matiere),
            };
        }));
        return results;
    }
    async getEnseignantsArchivesWithModules() {
        try {
            const archives = await this.prisma.archiveEnseignant.findMany({
                orderBy: {
                    dateArchived: 'desc',
                },
            });
            const results = await Promise.all(archives.map(async (archivedProf) => {
                let modulesList = [];
                if (archivedProf.auth_id) {
                    const matieres = await this.prisma.matiere.findMany({
                        where: {
                            professors_auth_ids: {
                                has: archivedProf.auth_id,
                            },
                        },
                        select: { nom_matiere: true },
                    });
                    modulesList = matieres.map((m) => m.nom_matiere);
                }
                return {
                    ...archivedProf,
                    fullname: `${archivedProf.nom} ${archivedProf.prenom}`,
                    modules: modulesList,
                };
            }));
            return results.map(({ dateArchived, ...rest }) => ({
                ...rest,
                fcmToken: null,
                role: "PROF"
            }));
        }
        catch (error) {
            throw new Error("Erreur lors de la récupération des archives enseignants avec modules: " + error);
        }
    }
    async archiveEnseignant(auth_id) {
        return await this.prisma.$transaction(async (tx) => {
            const enseignant = await tx.professeur.findUnique({
                where: { auth_id: auth_id },
            });
            if (!enseignant) {
                throw new Error("Enseignant non trouvé");
            }
            await tx.archiveEnseignant.create({
                data: {
                    auth_id: enseignant.auth_id,
                    nom: enseignant.nom,
                    prenom: enseignant.prenom,
                    email: enseignant.email,
                    date_naissance: enseignant.date_naissance,
                    description: enseignant.description,
                    willaya_naiss: enseignant.willaya_naiss,
                    dateArchived: new Date(),
                },
            });
            return await tx.professeur.delete({
                where: { auth_id: auth_id },
            });
        });
    }
    async restoreEnseignant(auth_id) {
        return await this.prisma.$transaction(async (tx) => {
            const archivedProf = await tx.archiveEnseignant.findUnique({
                where: { auth_id: auth_id },
            });
            if (!archivedProf) {
                throw new Error("Enseignant non trouvé dans l'archive");
            }
            const restored = await tx.professeur.create({
                data: {
                    auth_id: archivedProf.auth_id,
                    nom: archivedProf.nom,
                    prenom: archivedProf.prenom,
                    email: archivedProf.email,
                    date_naissance: archivedProf.date_naissance,
                    willaya_naiss: archivedProf.willaya_naiss,
                    description: archivedProf.description,
                    role: "PROF",
                },
            });
            await tx.archiveEnseignant.delete({
                where: { auth_id: archivedProf.auth_id },
            });
            return restored;
        });
    }
    async createProf(data) {
        return await this.prisma.$transaction(async (tx) => {
            const { data: authUser, error: authError } = await this.supabaseAdmin.auth.admin.createUser({
                email: data.email,
                password: data.password,
                email_confirm: true,
                user_metadata: { role: 'PROF' }
            });
            if (authError) {
                throw new common_1.BadRequestException(`Erreur Supabase: ${authError.message}`);
            }
            const authId = authUser.user.id;
            const prof = await tx.professeur.create({
                data: {
                    auth_id: authId,
                    nom: data.nom,
                    prenom: data.prenom,
                    email: data.email,
                    willaya_naiss: data.willayaNaiss,
                    date_naissance: new Date(data.dateNaissance),
                    role: 'PROF',
                    description: data.description,
                },
            });
            if (data.modules && data.modules.length > 0) {
                await tx.matiere.updateMany({
                    where: {
                        nom_matiere: { in: data.modules }
                    },
                    data: {
                        professors_auth_ids: {
                            push: authId
                        }
                    }
                });
            }
            return prof;
        });
    }
    async updateProfArchivees(authId, updateData) {
        return await this.prisma.$transaction(async (tx) => {
            const profMisAJour = await tx.archiveEnseignant.update({
                where: { auth_id: authId },
                data: {
                    nom: updateData.nom,
                    prenom: updateData.prenom,
                    email: updateData.email,
                    description: updateData.description,
                    date_naissance: updateData.date_naissance ? new Date(updateData.date_naissance) : undefined,
                    willaya_naiss: updateData.willaya_naiss,
                }
            });
            let modulesResult = [];
            if (updateData.modules) {
                const matieresActuelles = await tx.matiere.findMany({
                    where: { professors_auth_ids: { has: authId } }
                });
                for (const matiere of matieresActuelles) {
                    await tx.matiere.update({
                        where: { id: matiere.id },
                        data: {
                            professors_auth_ids: {
                                set: matiere.professors_auth_ids.filter(id => id !== authId)
                            }
                        }
                    });
                }
                const nouvellesMatieres = await tx.matiere.findMany({
                    where: {
                        nom_matiere: { in: updateData.modules }
                    }
                });
                for (const matiere of nouvellesMatieres) {
                    await tx.matiere.update({
                        where: { id: matiere.id },
                        data: {
                            professors_auth_ids: {
                                push: authId
                            }
                        }
                    });
                }
                modulesResult = updateData.modules;
            }
            else {
                const matieresAnciennes = await tx.matiere.findMany({
                    where: { professors_auth_ids: { has: authId } },
                    select: { nom_matiere: true }
                });
                modulesResult = matieresAnciennes.map(m => m.nom_matiere);
            }
            const { dateArchived, ...profData } = profMisAJour;
            return {
                ...profData,
                role: "PROF",
                fullname: `${profData.nom} ${profData.prenom}`,
                modules: modulesResult,
                fcmToken: null
            };
        });
    }
    async updateProfWithPassword(authId, updateData) {
        return await this.prisma.$transaction(async (tx) => {
            const profMisAJour = await tx.professeur.update({
                where: { auth_id: authId },
                data: {
                    nom: updateData.nom,
                    prenom: updateData.prenom,
                    email: updateData.email,
                    description: updateData.description,
                    date_naissance: updateData.date_naissance ? new Date(updateData.date_naissance) : undefined,
                    willaya_naiss: updateData.willaya_naiss,
                }
            });
            let modulesResult = [];
            if (updateData.modules) {
                const matieresActuelles = await tx.matiere.findMany({
                    where: { professors_auth_ids: { has: authId } }
                });
                for (const matiere of matieresActuelles) {
                    await tx.matiere.update({
                        where: { id: matiere.id },
                        data: {
                            professors_auth_ids: {
                                set: matiere.professors_auth_ids.filter(id => id !== authId)
                            }
                        }
                    });
                }
                const nouvellesMatieres = await tx.matiere.findMany({
                    where: {
                        nom_matiere: { in: updateData.modules }
                    }
                });
                for (const matiere of nouvellesMatieres) {
                    await tx.matiere.update({
                        where: { id: matiere.id },
                        data: {
                            professors_auth_ids: {
                                push: authId
                            }
                        }
                    });
                }
                modulesResult = updateData.modules;
            }
            else {
                const matieresAnciennes = await tx.matiere.findMany({
                    where: { professors_auth_ids: { has: authId } },
                    select: { nom_matiere: true }
                });
                modulesResult = matieresAnciennes.map(m => m.nom_matiere);
            }
            return {
                ...profMisAJour,
                fullname: `${profMisAJour.nom} ${profMisAJour.prenom}`,
                modules: modulesResult
            };
        });
    }
    async getAllScolariteMembers() {
        try {
            return await this.prisma.serviceScolarite.findMany({
                select: {
                    auth_id: true,
                    nom: true,
                    prenom: true,
                    email: true,
                    cycle_responsable: true,
                },
                orderBy: {
                    nom: 'asc',
                },
            });
        }
        catch (error) {
            throw new Error("Erreur lors de la récupération des membres de scolarité: " + error);
        }
    }
    async createScolarite(data) {
        const defaultNiveaux = {
            'preparatoire': ['1CPI', '2CPI'],
            'superieure': ['1CS', '2CS', '3CS']
        };
        const cycleKey = data.cycle.toLowerCase();
        const existingProf = await this.prisma.professeur.findUnique({
            where: { email: data.email }
        });
        if (existingProf) {
            return await this.prisma.serviceScolarite.create({
                data: {
                    auth_id: existingProf.auth_id,
                    nom: existingProf.nom,
                    prenom: existingProf.prenom,
                    email: existingProf.email,
                    role: 'ADMIN_SCOLARITE',
                    cycle_responsable: data.cycle,
                    niveaux_autorises: defaultNiveaux[cycleKey],
                }
            });
        }
        const existingScolarite = await this.prisma.serviceScolarite.findUnique({
            where: { email: data.email }
        });
        if (existingScolarite) {
            throw new Error('Cet utilisateur existe déjà dans le service scolarité');
        }
        return await this.prisma.$transaction(async (tx) => {
            const { data: authUser, error: authError } = await this.supabaseAdmin.auth.admin.createUser({
                email: data.email,
                password: data.password,
                email_confirm: true,
                user_metadata: { role: 'ADMIN_SCOLARITE' }
            });
            if (authError)
                throw new Error(authError.message);
            return await tx.serviceScolarite.create({
                data: {
                    auth_id: authUser.user.id,
                    nom: data.nom,
                    prenom: data.prenom,
                    email: data.email,
                    role: 'ADMIN_SCOLARITE',
                    cycle_responsable: data.cycle,
                    niveaux_autorises: defaultNiveaux[cycleKey],
                },
            });
        });
    }
    async updateScolarite(auth_id, updateData) {
        const defaultNiveaux = {
            'preparatoire': ['1CPI', '2CPI'],
            'superieure': ['1CS', '2CS', '3CS']
        };
        let { cycle, ...otherData } = updateData;
        let niveaux_autorises = undefined;
        if (cycle) {
            const newCycle = cycle.toLowerCase();
            niveaux_autorises = defaultNiveaux[newCycle];
        }
        return await this.prisma.serviceScolarite.update({
            where: { auth_id },
            data: {
                ...otherData,
                ...(cycle && { cycle_responsable: cycle }),
                ...(niveaux_autorises && { niveaux_autorises }),
            },
        });
    }
    async deleteScolarite(auth_id) {
        return await this.prisma.$transaction(async (tx) => {
            const member = await tx.serviceScolarite.findUnique({ where: { auth_id } });
            if (member?.auth_id) {
                await this.supabaseAdmin.auth.admin.deleteUser(member.auth_id);
            }
            return await tx.serviceScolarite.delete({ where: { auth_id } });
        });
    }
    async getEmploiRegroupe(niveau) {
        const seances = await this.prisma.emploi_du_temps.findMany({
            where: {
                situation: niveau,
            },
            select: {
                id: true,
                jour: true,
                heureDebut: true,
                heureFin: true,
                salle: true,
                specialite: true,
                typeSeance: true,
                groupe: true,
                section: true,
                matiere: {
                    select: { nom_matiere: true }
                },
                professeur: {
                    select: { nom: true, prenom: true }
                }
            },
            orderBy: [
                { jour: 'asc' },
                { heureDebut: 'asc' },
            ],
        });
        return seances.reduce((acc, seance) => {
            const jour = seance.jour;
            const formattedSeance = {
                id: seance.id,
                jour: seance.jour,
                section: seance.section || 'N/A',
                groupe: seance.groupe || 'N/A',
                heure: `${this.formatTime(seance.heureDebut)} - ${this.formatTime(seance.heureFin)}`,
                matiere: seance.matiere.nom_matiere,
                professeur: seance.professeur ? `${seance.professeur.nom} ${seance.professeur.prenom}` : 'N/A',
                salle: seance.salle,
                specialite: seance.specialite || 'Tronc Commun',
                type: seance.typeSeance
            };
            if (!acc[jour]) {
                acc[jour] = [];
            }
            acc[jour].push(formattedSeance);
            return acc;
        }, {});
    }
    async getExamensRegroupes(niveau) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [examens, professeurs] = await Promise.all([
            this.prisma.examen.findMany({
                where: {
                    situation: niveau,
                    type: 'EMD',
                    date: { gte: today }
                },
                include: { matiere: { select: { nom_matiere: true } } },
                orderBy: [{ date: 'asc' }, { heureDebut: 'asc' }],
            }),
            this.prisma.professeur.findMany({
                select: { auth_id: true, nom: true, prenom: true }
            })
        ]);
        if (examens.length === 0)
            return [];
        const profMap = {};
        professeurs.forEach(p => {
            if (p.auth_id)
                profMap[p.auth_id] = `${p.nom} ${p.prenom}`;
        });
        return examens.reduce((acc, examen) => {
            const dateKey = examen.date.toISOString().split('T');
            const formattedExamen = {
                matiere: examen.matiere.nom_matiere,
                horaire: `${this.formatTime(examen.heureDebut)} - ${this.formatTime(examen.heureFin)}`,
                salle: examen.salle,
                type: examen.type,
                specialite: examen.specialite || 'Tronc Commun',
                responsables: examen.responsables.map(id => profMap[id] || id),
                surveillants: examen.surveillances.map(id => profMap[id] || id)
            };
            if (!acc[dateKey])
                acc[dateKey] = [];
            acc[dateKey].push(formattedExamen);
            return acc;
        }, {});
    }
    formatTime(time) {
        return new Intl.DateTimeFormat('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'UTC'
        }).format(time);
    }
    async getExamensRegroupesRemp(niveau) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [examens, professeurs] = await Promise.all([
            this.prisma.examen.findMany({
                where: {
                    situation: niveau,
                    type: 'REMPLACEMENT',
                    date: { gte: today }
                },
                include: { matiere: { select: { nom_matiere: true } } },
                orderBy: [{ date: 'asc' }, { heureDebut: 'asc' }],
            }),
            this.prisma.professeur.findMany({
                select: { auth_id: true, nom: true, prenom: true }
            })
        ]);
        if (examens.length === 0)
            return [];
        const profMap = {};
        professeurs.forEach(p => {
            if (p.auth_id)
                profMap[p.auth_id] = `${p.nom} ${p.prenom}`;
        });
        return examens.reduce((acc, examen) => {
            const dateKey = examen.date.toISOString().split('T');
            const formattedExamen = {
                matiere: examen.matiere.nom_matiere,
                horaire: `${this.formatTime(examen.heureDebut)} - ${this.formatTime(examen.heureFin)}`,
                salle: examen.salle,
                type: examen.type,
                specialite: examen.specialite || 'Tronc Commun',
                responsables: examen.responsables.map(id => profMap[id] || id),
                surveillants: examen.surveillances.map(id => profMap[id] || id)
            };
            if (!acc[dateKey])
                acc[dateKey] = [];
            acc[dateKey].push(formattedExamen);
            return acc;
        }, {});
    }
    async getEtudiantsEnAlerteExclusion() {
        const [matieres, justificatifs, decisions, utilisateurs] = await Promise.all([
            this.prisma.matiere.findMany({
                select: { id: true, nom_matiere: true, nombre_exclus: true, Methode_calcule: true }
            }),
            this.prisma.justificatif.findMany({ where: { status: 'VALIDE' } }),
            this.prisma.exclusionRecord.findMany(),
            this.prisma.professeur.findMany({
                select: { auth_id: true, nom: true, prenom: true }
            })
        ]);
        const profMap = {};
        utilisateurs.forEach(u => {
            if (u.auth_id)
                profMap[u.auth_id] = `${u.nom} ${u.prenom}`;
        });
        const alertes = [];
        for (const matiere of matieres) {
            const seances = await this.prisma.absence.findMany({
                where: { matiereId: matiere.id },
                select: { absences: true, dateAbsence: true, profAuthId: true }
            });
            const absenceCounter = {};
            const studentProfsMap = {};
            seances.forEach(seance => {
                seance.absences.forEach(authId => {
                    const isJustified = justificatifs.some(j => j.studentAuthId === authId &&
                        j.matiereIds.includes(matiere.id) &&
                        seance.dateAbsence >= j.dateAbsenceDebut &&
                        seance.dateAbsence <= j.dateAbsenceFin);
                    if (matiere.Methode_calcule || !isJustified) {
                        absenceCounter[authId] = (absenceCounter[authId] || 0) + 1;
                        if (seance.profAuthId) {
                            if (!studentProfsMap[authId]) {
                                studentProfsMap[authId] = new Set();
                            }
                            studentProfsMap[authId].add(seance.profAuthId);
                        }
                    }
                });
            });
            for (const [authId, count] of Object.entries(absenceCounter)) {
                if (count >= matiere.nombre_exclus) {
                    const etudiant = await this.prisma.etudiant.findUnique({
                        where: { auth_id: authId },
                        select: { nom: true, prenom: true, situation: true, specialite: true, groupe: true, maladeCr: true }
                    });
                    if (etudiant) {
                        const decisionExistante = decisions.find(d => d.studentAuthId === authId && d.matiereId === matiere.id);
                        const profIds = Array.from(studentProfsMap[authId] || []);
                        const nomsProfs = profIds.map(id => profMap[id] || "Enseignant non identifié").join(' / ');
                        alertes.push({
                            authId: authId,
                            nom: etudiant.nom,
                            prenom: etudiant.prenom,
                            niveau: etudiant.situation,
                            specialite: etudiant.specialite || '-',
                            groupe: etudiant.groupe,
                            module: matiere.nom_matiere,
                            matiereId: matiere.id,
                            nbAbsences: count,
                            maladeCr: etudiant.maladeCr,
                            Enseignant: nomsProfs || "Non spécifié",
                            statut: decisionExistante ? decisionExistante.status : 'En Attente'
                        });
                    }
                }
            }
        }
        return {
            configGenerale: matieres.length > 0 ? {
                seuil: matieres.nombre_exclus,
                methode: matieres.Methode_calcule
            } : null,
            etudiantsEnAlerte: alertes
        };
    }
    async updateGlobalExclusionConfig(newSeuil, newMethode) {
        const updateResult = await this.prisma.matiere.updateMany({
            data: {
                nombre_exclus: newSeuil,
                Methode_calcule: newMethode,
            },
        });
        return {
            success: true,
            message: `Configuration mise à jour pour ${updateResult.count} modules.`,
            newSeuil,
            newMethode: newMethode ? 'Justifiée + Non Justifiée' : 'Uniquement Non Justifiée'
        };
    }
    async getDossierExclusionEtudiant(authId, matiereId) {
        const [etudiant, matiere, seances, justificatifs] = await Promise.all([
            this.prisma.etudiant.findUnique({ where: { auth_id: authId } }),
            this.prisma.matiere.findUnique({ where: { id: matiereId } }),
            this.prisma.absence.findMany({
                where: { matiereId: matiereId, absences: { has: authId } },
                orderBy: { dateAbsence: 'desc' }
            }),
            this.prisma.justificatif.findMany({
                where: { studentAuthId: authId, status: 'VALIDE', matiereIds: { has: matiereId } }
            })
        ]);
        const historique = await Promise.all(seances.map(async (seance) => {
            const isJustified = justificatifs.some(j => seance.dateAbsence >= j.dateAbsenceDebut && seance.dateAbsence <= j.dateAbsenceFin);
            const joursSemaine = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
            const jourNom = joursSemaine[seance.dateAbsence.getDay()];
            const emploisPossibles = await this.prisma.emploi_du_temps.findMany({
                where: {
                    matiereId: matiereId,
                    jour: { equals: jourNom, mode: 'insensitive' },
                    situation: seance.situation,
                }
            });
            const emploiMatch = emploisPossibles.find(e => {
                const isSameGroup = e.groupe.some(g => g.trim() === seance.groupe.toString());
                if (!isSameGroup)
                    return false;
                const formatTime = (d) => {
                    const hh = d.getHours().toString().padStart(2, '0');
                    const mm = d.getMinutes().toString().padStart(2, '0');
                    const hhUTC = d.getUTCHours().toString().padStart(2, '0');
                    const mmUTC = d.getUTCMinutes().toString().padStart(2, '0');
                    return [`${hh}:${mm}`, `${hhUTC}:${mmUTC}`];
                };
                const [localTime, utcTime] = formatTime(e.heureDebut);
                return localTime === seance.heureDebut || utcTime === seance.heureDebut;
            });
            let heureFinStr = "--:--";
            if (emploiMatch && emploiMatch.heureFin) {
                const h = emploiMatch.heureFin.getHours().toString().padStart(2, '0');
                const m = emploiMatch.heureFin.getMinutes().toString().padStart(2, '0');
                heureFinStr = `${h}:${m}`;
            }
            return {
                date: seance.dateAbsence.toLocaleDateString('fr-FR'),
                intervalleHeure: `${seance.heureDebut}---${heureFinStr}`,
                isJustified: isJustified
            };
        }));
        return {
            nomComplet: `${etudiant.nom} ${etudiant.prenom}`,
            module: matiere.nom_matiere,
            absJustifiee: historique.filter(h => h.isJustified).length,
            absNonJustifiee: historique.filter(h => !h.isJustified).length,
            historique: historique,
            maladeCr: etudiant.maladeCr
        };
    }
    async prononcerExclusion(studentAuthId, matiereId) {
        try {
            const decision = await this.prisma.exclusionRecord.upsert({
                where: {
                    studentAuthId_matiereId: {
                        studentAuthId: studentAuthId,
                        matiereId: matiereId,
                    },
                },
                update: {
                    status: 'EXCLU',
                    dateDecision: new Date(),
                },
                create: {
                    studentAuthId: studentAuthId,
                    matiereId: matiereId,
                    status: 'EXCLU',
                },
            });
            return {
                success: true,
                message: "L'étudiant a été marqué comme exclu avec succès.",
                data: decision,
            };
        }
        catch (error) {
            throw new Error("Erreur lors de la prononciation de l'exclusion : " + error);
        }
    }
    async accorderDerogation(studentAuthId, matiereId) {
        return await this.prisma.exclusionRecord.upsert({
            where: {
                studentAuthId_matiereId: {
                    studentAuthId: studentAuthId,
                    matiereId: matiereId,
                },
            },
            update: { status: 'DEROGATION', dateDecision: new Date() },
            create: {
                studentAuthId: studentAuthId,
                matiereId: matiereId,
                status: 'DEROGATION',
            },
        });
    }
    async afficherparametres() {
        const seuil = await this.prisma.matiere.findFirst({
            select: { Methode_calcule: true, nombre_exclus: true }
        });
        return { seuil: seuil.nombre_exclus, Methode_calcule: seuil.Methode_calcule };
    }
    async rechercherDansListeExclusion(listeExclusion, query) {
        const configGenerale = listeExclusion?.configGenerale || {};
        let arrayToFilter = [];
        if (listeExclusion && Array.isArray(listeExclusion.etudiantsEnAlerte)) {
            arrayToFilter = listeExclusion.etudiantsEnAlerte;
        }
        else if (Array.isArray(listeExclusion)) {
            arrayToFilter = listeExclusion;
        }
        console.log(`📊 Nombre d'étudiants avant filtrage: ${arrayToFilter.length}`);
        if (!query || query.trim() === '') {
            return {
                configGenerale,
                etudiantsEnAlerte: arrayToFilter
            };
        }
        const searchTxt = query.toLowerCase().trim();
        const filteredEtudiants = arrayToFilter.filter((item) => {
            const nom = item.nom ? String(item.nom).toLowerCase().trim() : '';
            const prenom = item.prenom ? String(item.prenom).toLowerCase().trim() : '';
            const moduleName = item.module ? String(item.module).toLowerCase().trim() : '';
            return nom.includes(searchTxt) || prenom.includes(searchTxt) || moduleName.includes(searchTxt);
        });
        console.log(`🎯 Nombre d'étudiants après filtrage: ${filteredEtudiants.length}`);
        return {
            configGenerale: configGenerale,
            etudiantsEnAlerte: filteredEtudiants
        };
    }
    async getAdminProfile(authId) {
        const admin = await this.prisma.admin.findUnique({
            where: { auth_id: authId },
            select: {
                nom: true,
                prenom: true,
            }
        });
        if (!admin)
            throw new Error("Profil Admin introuvable");
        return {
            nomComplet: `${admin.prenom} ${admin.nom}`,
        };
    }
    async rechercherEtudiant(query) {
        const cleanQuery = query.trim();
    }
    async getUnreadNotifications() {
        const notifications = await this.prisma.contact_admin.findMany({
            where: {
                statut: "non_lu"
            },
            orderBy: {
                createdAt: 'desc'
            },
            select: {
                id: true,
                senderName: true,
                authId: true,
                description: true,
                sujet: true,
                createdAt: true,
                role: true
            }
        });
        return notifications.map(notif => ({
            id: notif.id,
            authId: notif.authId,
            senderName: notif.senderName,
            message: notif.description,
            titre: notif.sujet,
            role: notif.role,
            date: notif.createdAt.toLocaleDateString('fr-FR')
        }));
    }
    async markAsRead(id) {
        return await this.prisma.contact_admin.update({
            where: { id: id },
            data: { statut: "lu" }
        });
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
    async respondAndNotify(targetAuthId, title, content, auth_sender) {
        const token = await this.getFcmToken(targetAuthId);
        const notificationTitle = `${title}`;
        const notificationContent = `${content}`;
        if (token) {
            const fcmMessage = {
                notification: { title: notificationTitle, body: notificationContent },
                token: token,
                data: { type: 'ADMIN_REPLY' },
            };
            try {
                await firebase_config_1.firebaseAdmin.messaging().send(fcmMessage);
            }
            catch (error) {
                console.error("Firebase Error:", error);
            }
        }
        return await this.prisma.notification.create({
            data: {
                title: notificationTitle,
                content: notificationContent,
                from: 'Service Administration',
                auth_sender: auth_sender,
                targetStudentId: [targetAuthId],
                isGlobal: false,
            },
        });
    }
    async searchEtudiants(query) {
        const cleanQuery = query.trim();
        const etudiants = await this.prisma.etudiant.findMany({
            where: {
                OR: [
                    { nom: { contains: cleanQuery, mode: 'insensitive' } },
                    { prenom: { contains: cleanQuery, mode: 'insensitive' } },
                    {
                        AND: [
                            { nom: { contains: cleanQuery, mode: 'insensitive' } },
                            { prenom: { contains: cleanQuery, mode: 'insensitive' } }
                        ],
                    },
                ],
            },
            select: {
                nom: true,
                prenom: true,
                email: true,
                situation: true,
                specialite: true,
                groupe: true,
                matricule: true,
                date_naissance: true,
                willaya_naiss: true,
                maladeCr: true,
                auth_id: true,
            },
        });
        return etudiants.map(etudiant => ({
            ...etudiant,
            fullname: `${etudiant.nom} ${etudiant.prenom}`
        }));
    }
    async searchEtudiantsArchives(query) {
        const cleanQuery = query.trim();
        const etudiantsArchives = await this.prisma.archive.findMany({
            where: {
                OR: [
                    { nom: { contains: cleanQuery, mode: 'insensitive' } },
                    { prenom: { contains: cleanQuery, mode: 'insensitive' } },
                    {
                        AND: [
                            { nom: { contains: cleanQuery, mode: 'insensitive' } },
                            { prenom: { contains: cleanQuery, mode: 'insensitive' } }
                        ],
                    },
                ],
            },
            select: {
                nom: true,
                prenom: true,
                email: true,
                situation: true,
                specialite: true,
                groupe: true,
                matricule: true,
                date_naissance: true,
                willaya_naiss: true,
                maladeCr: true,
                authId: true
            },
        });
        return etudiantsArchives.map(etudiant => ({
            ...etudiant,
            fullname: `${etudiant.nom} ${etudiant.prenom}`
        }));
    }
    async searchEnseignants(query) {
        const cleanQuery = query.trim();
        const enseignants = await this.prisma.professeur.findMany({
            where: {
                OR: [
                    { nom: { contains: cleanQuery, mode: 'insensitive' } },
                    { prenom: { contains: cleanQuery, mode: 'insensitive' } },
                    {
                        AND: [
                            { nom: { contains: cleanQuery, mode: 'insensitive' } },
                            { prenom: { contains: cleanQuery, mode: 'insensitive' } }
                        ],
                    },
                ],
            },
            orderBy: { nom: 'asc' }
        });
        const results = await Promise.all(enseignants.map(async (prof) => {
            const matieres = await this.prisma.matiere.findMany({
                where: {
                    professors_auth_ids: {
                        has: prof.auth_id,
                    },
                },
                select: { nom_matiere: true },
            });
            return {
                ...prof,
                modules: matieres.map((m) => m.nom_matiere).join('\n'),
                fullname: `${prof.nom} ${prof.prenom}`
            };
        }));
        return results;
    }
    async searchEnseignantsArchives(query) {
        const cleanQuery = query.trim();
        const enseignants = await this.prisma.archiveEnseignant.findMany({
            where: {
                OR: [
                    { nom: { contains: cleanQuery, mode: 'insensitive' } },
                    { prenom: { contains: cleanQuery, mode: 'insensitive' } },
                    {
                        AND: [
                            { nom: { contains: cleanQuery, mode: 'insensitive' } },
                            { prenom: { contains: cleanQuery, mode: 'insensitive' } }
                        ],
                    },
                ],
            },
            orderBy: { nom: 'asc' }
        });
        const results = await Promise.all(enseignants.map(async (prof) => {
            const matieres = await this.prisma.matiere.findMany({
                where: {
                    professors_auth_ids: {
                        has: prof.auth_id || prof.auth_id,
                    },
                },
                select: { nom_matiere: true },
            });
            return {
                ...prof,
                modules: matieres.map((m) => m.nom_matiere).join('\n'),
                fullname: `${prof.nom} ${prof.prenom}`
            };
        }));
        return results;
    }
    async importSallesFromExcel(file) {
        if (!file || !file.buffer) {
            throw new common_1.BadRequestException('Fichier invalide ou corrompu.');
        }
        try {
            const workbook = XLSX.read(file.buffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames;
            if (!sheetName) {
                throw new common_1.BadRequestException("Le fichier Excel ne contient aucune feuille de calcul.");
            }
            const worksheet = workbook.Sheets[sheetName];
            const rawData = XLSX.utils.sheet_to_json(worksheet);
            if (rawData.length === 0) {
                throw new common_1.BadRequestException("Le fichier Excel est vide.");
            }
            const sallesToSave = [];
            for (const row of rawData) {
                if (!row.salleName || !row.situation) {
                    continue;
                }
                let studentIds = [];
                if (row.studentAuthIds) {
                    studentIds = String(row.studentAuthIds)
                        .split(',')
                        .map(id => id.trim())
                        .filter(id => id.length > 0);
                }
                sallesToSave.push({
                    salleName: String(row.salleName).trim(),
                    situation: String(row.situation).trim(),
                    specialite: row.specialite ? String(row.specialite).trim() : null,
                    studentAuthIds: studentIds,
                });
            }
            if (sallesToSave.length === 0) {
                throw new common_1.BadRequestException("Aucune donnée valide à insérer.");
            }
            const result = await this.prisma.salleExamen.createMany({
                data: sallesToSave,
                skipDuplicates: true,
            });
            return {
                success: true,
                message: `${result.count} salles d'examen ont été importées et enregistrées avec succès !`,
                count: result.count,
            };
        }
        catch (error) {
            console.error("❌ Erreur d'insertion dans la base de données:", error);
            throw new common_1.BadRequestException("Échec de l'enregistrement des données. Vérifiez le format du fichier Excel.");
        }
    }
    async importMatieresFromExcel(file) {
        if (!file || !file.buffer) {
            throw new common_1.BadRequestException('Fichier invalide ou corrompu.');
        }
        try {
            const workbook = XLSX.read(file.buffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames;
            if (!sheetName) {
                throw new common_1.BadRequestException("Le fichier Excel ne contient aucune feuille.");
            }
            const worksheet = workbook.Sheets[sheetName];
            const rawData = XLSX.utils.sheet_to_json(worksheet);
            if (rawData.length === 0) {
                throw new common_1.BadRequestException("Le fichier Excel est vide.");
            }
            const matieresToSave = [];
            for (const row of rawData) {
                if (!row.nom_matiere || !row.situation) {
                    continue;
                }
                let specialitesArray = [];
                if (row.specialite) {
                    specialitesArray = String(row.specialite)
                        .split(',')
                        .map(s => s.trim())
                        .filter(s => s.length > 0);
                }
                let professorsArray = [];
                if (row.professors_auth_ids) {
                    professorsArray = String(row.professors_auth_ids)
                        .split(',')
                        .map(id => id.trim())
                        .filter(id => id.length > 0);
                }
                matieresToSave.push({
                    nom_matiere: String(row.nom_matiere).trim(),
                    situation: String(row.situation).trim(),
                    coefficient: row.coefficient ? Number(row.coefficient) : 1,
                    nombre_exclus: row.nombre_exclus ? Number(row.nombre_exclus) : 5,
                    specialite: specialitesArray,
                    professors_auth_ids: professorsArray,
                    Methode_calcule: row.Methode_calcule !== undefined ? String(row.Methode_calcule).toLowerCase() === 'true' : true,
                });
            }
            if (matieresToSave.length === 0) {
                throw new common_1.BadRequestException("Aucune donnée valide à insérer.");
            }
            const result = await this.prisma.matiere.createMany({
                data: matieresToSave,
                skipDuplicates: true,
            });
            return {
                success: true,
                message: `${result.count} matières ont été importées et enregistrées avec succès !`,
                count: result.count,
            };
        }
        catch (error) {
            console.error("❌ Erreur d'insertion des matières:", error);
            throw new common_1.BadRequestException("Échec de l'enregistrement des matières. Vérifiez le format du fichier Excel.");
        }
    }
    async importEmploisFromExcel(file) {
        if (!file || !file.buffer) {
            throw new common_1.BadRequestException('Fichier invalide ou corrompu.');
        }
        try {
            const workbook = XLSX.read(file.buffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames;
            if (!sheetName) {
                throw new common_1.BadRequestException("Le fichier Excel ne contient aucune feuille.");
            }
            const worksheet = workbook.Sheets[sheetName];
            const rawData = XLSX.utils.sheet_to_json(worksheet);
            if (rawData.length === 0) {
                throw new common_1.BadRequestException("Le fichier Excel est vide.");
            }
            const emploisToSave = [];
            const baseDate = new Date();
            for (const row of rawData) {
                if (!row.jour || !row.heureDebut || !row.heureFin || !row.typeSeance || !row.matiereId) {
                    continue;
                }
                const [startH, startM] = String(row.heureDebut).split(':').map(Number);
                const [endH, endM] = String(row.heureFin).split(':').map(Number);
                const dDebut = new Date(baseDate);
                dDebut.setHours(startH || 8, startM || 0, 0, 0);
                const dFin = new Date(baseDate);
                dFin.setHours(endH || 9, endM || 30, 0, 0);
                let groupesArray = [];
                if (row.groupe) {
                    groupesArray = String(row.groupe)
                        .split(',')
                        .map(g => g.trim())
                        .filter(g => g.length > 0);
                }
                emploisToSave.push({
                    jour: String(row.jour).trim(),
                    heureDebut: dDebut,
                    heureFin: dFin,
                    typeSeance: String(row.typeSeance).trim(),
                    salle: String(row.salle || '').trim(),
                    situation: String(row.situation || '').trim(),
                    specialite: row.specialite ? String(row.specialite).trim() : null,
                    section: row.section ? String(row.section).trim() : null,
                    groupe: groupesArray,
                    matiereId: Number(row.matiereId),
                    professeurId: row.professeurId ? String(row.professeurId).trim() : null,
                });
            }
            if (emploisToSave.length === 0) {
                throw new common_1.BadRequestException("Aucune donnée d'emploi du temps valide à insérer.");
            }
            const result = await this.prisma.emploi_du_temps.createMany({
                data: emploisToSave,
                skipDuplicates: true,
            });
            return {
                success: true,
                message: `${result.count} séances d'emploi du temps importées avec succès !`,
                count: result.count,
            };
        }
        catch (error) {
            console.error("❌ Erreur d'insertion de l'emploi du temps:", error);
            throw new common_1.BadRequestException("Échec de l'importation. Vérifiez les IDs des matières/professeurs et le format des heures (HH:MM).");
        }
    }
    async importExamensFromExcel(file, examType) {
        if (!file || !file.buffer) {
            throw new common_1.BadRequestException('Fichier invalide ou corrompu.');
        }
        try {
            const workbook = XLSX.read(file.buffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames;
            const worksheet = workbook.Sheets[sheetName];
            const rawData = XLSX.utils.sheet_to_json(worksheet);
            if (rawData.length === 0) {
                throw new common_1.BadRequestException("Le fichier Excel est vide.");
            }
            const allMatieres = await this.prisma.matiere.findMany({
                select: { id: true, nom_matiere: true }
            });
            const matiereMap = new Map();
            allMatieres.forEach(m => {
                matiereMap.set(m.nom_matiere.trim().toLowerCase(), m.id);
            });
            const examensToSave = [];
            for (const row of rawData) {
                if (!row.date || !row.heureDebut || !row.heureFin || !row.salle || !row.matiereName || !row.situation) {
                    continue;
                }
                const excelMatiereName = String(row.matiereName).trim();
                const foundMatiereId = matiereMap.get(excelMatiereName.toLowerCase());
                if (!foundMatiereId) {
                    console.warn(`⚠️ La matière "${excelMatiereName}" n'existe pas dans la table Matiere. Ligne sautée.`);
                    continue;
                }
                const examDate = new Date(row.date);
                if (isNaN(examDate.getTime()))
                    continue;
                const [startH, startM] = String(row.heureDebut).split(':').map(Number);
                const [endH, endM] = String(row.heureFin).split(':').map(Number);
                const dDebut = new Date(examDate);
                dDebut.setHours(startH || 0, startM || 0, 0, 0);
                const dFin = new Date(examDate);
                dFin.setHours(endH || 0, endM || 0, 0, 0);
                const responsablesArray = row.responsables
                    ? String(row.responsables).split(',').map(r => r.trim()).filter(r => r.length > 0)
                    : [];
                const surveillancesArray = row.surveillances
                    ? String(row.surveillances).split(',').map(s => s.trim()).filter(s => s.length > 0)
                    : [];
                examensToSave.push({
                    date: examDate,
                    heureDebut: dDebut,
                    heureFin: dFin,
                    salle: String(row.salle).trim(),
                    type: examType,
                    matiereName: excelMatiereName,
                    matiereId: foundMatiereId,
                    situation: String(row.situation).trim(),
                    specialite: row.specialite ? String(row.specialite).trim() : null,
                    responsables: responsablesArray,
                    surveillances: surveillancesArray,
                });
            }
            if (examensToSave.length === 0) {
                throw new common_1.BadRequestException(`Aucun examen valide trouvé ou correspondances de matières introuvables.`);
            }
            const result = await this.prisma.examen.createMany({
                data: examensToSave,
                skipDuplicates: true,
            });
            return {
                success: true,
                message: `${result.count} examens de type (${examType}) importés avec génération automatique des IDs !`,
                count: result.count,
            };
        }
        catch (error) {
            console.error(`❌ Erreur d'importation des examens:`, error);
            throw new common_1.BadRequestException("Échec de l'importation massive des examens.");
        }
    }
    async importProfesseursFromExcel(file) {
        if (!file || !file.buffer) {
            throw new common_1.BadRequestException('Fichier invalide ou corrompu.');
        }
        try {
            const workbook = XLSX.read(file.buffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames;
            const worksheet = workbook.Sheets[sheetName];
            const rawData = XLSX.utils.sheet_to_json(worksheet);
            let successCount = 0;
            for (const row of rawData) {
                if (!row.nom || !row.prenom || !row.email || !row.willaya_naiss || !row.date_naissance) {
                    continue;
                }
                const email = String(row.email).trim().toLowerCase();
                const existingProf = await this.prisma.professeur.findUnique({ where: { email } });
                if (existingProf)
                    continue;
                const profPassword = row.password ? String(row.password).trim() : `ProfEsiSba2026@`;
                let supabaseAuthId = null;
                try {
                    const { data: authUser, error: authError } = await this.supabaseAdmin.auth.admin.createUser({
                        email: email,
                        password: profPassword,
                        email_confirm: true,
                        user_metadata: { role: 'PROFESSOR', nom: row.nom, prenom: row.prenom }
                    });
                    if (authError) {
                        console.error(`❌ Erreur Supabase Auth pour le professeur ${email}:`, authError.message);
                        continue;
                    }
                    supabaseAuthId = authUser.user.id;
                }
                catch (err) {
                    console.error(`Erreur Auth Professeur ${email}`, err);
                    continue;
                }
                await this.prisma.professeur.create({
                    data: {
                        auth_id: supabaseAuthId,
                        nom: String(row.nom).trim(),
                        prenom: String(row.prenom).trim(),
                        email: email,
                        role: row.role ? String(row.role).trim() : 'PROFESSOR',
                        description: row.description ? String(row.description).trim() : null,
                        willaya_naiss: String(row.willaya_naiss).trim(),
                        date_naissance: new Date(row.date_naissance),
                    }
                });
                successCount++;
            }
            return {
                success: true,
                message: `${successCount} professeurs ont été créés dans Supabase Auth et synchronisés en BDD !`,
            };
        }
        catch (error) {
            console.error("❌ Erreur globale lors de l'importation des professeurs:", error);
            throw new common_1.BadRequestException("Échec de l'importation massive des professeurs.");
        }
    }
    async importEtudiantsFromExcel(file) {
        if (!file || !file.buffer) {
            throw new common_1.BadRequestException('Fichier invalide ou corrompu.');
        }
        try {
            const workbook = XLSX.read(file.buffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames;
            const worksheet = workbook.Sheets[sheetName];
            const rawData = XLSX.utils.sheet_to_json(worksheet);
            let successCount = 0;
            for (const row of rawData) {
                if (!row.nom || !row.prenom || !row.email || !row.matricule || !row.situation || !row.groupe || !row.section) {
                    continue;
                }
                const email = String(row.email).trim().toLowerCase();
                const existingStudent = await this.prisma.etudiant.findUnique({ where: { email } });
                if (existingStudent)
                    continue;
                const userPassword = row.password ? String(row.password).trim() : `EsiSba2026@`;
                let supabaseAuthId = null;
                try {
                    const { data: authUser, error: authError } = await this.supabaseAdmin.auth.admin.createUser({
                        email: email,
                        password: userPassword,
                        email_confirm: true,
                        user_metadata: { role: 'STUDENT', nom: row.nom, prenom: row.prenom }
                    });
                    if (authError) {
                        console.error(`❌ Erreur Supabase Auth pour ${email}:`, authError.message);
                        continue;
                    }
                    supabaseAuthId = authUser.user.id;
                }
                catch (err) {
                    console.error(`Erreur lors de la création d'auth pour ${email}`, err);
                    continue;
                }
                await this.prisma.etudiant.create({
                    data: {
                        email: email,
                        auth_id: supabaseAuthId,
                        role: 'STUDENT',
                        nom: String(row.nom).trim(),
                        prenom: String(row.prenom).trim(),
                        etablissement: row.etablissement ? String(row.etablissement).trim() : 'ESI-SBA',
                        situation: String(row.situation).trim(),
                        groupe: Number(row.groupe),
                        section: String(row.section).trim(),
                        specialite: row.specialite ? String(row.specialite).trim() : null,
                        willaya_naiss: String(row.willaya_naiss || '').trim(),
                        commune: String(row.commune || '').trim(),
                        date_naissance: row.date_naissance ? new Date(row.date_naissance) : new Date(),
                        matricule: String(row.matricule).trim(),
                        maladeCr: row.maladeCr !== undefined ? String(row.maladeCr).toLowerCase() === 'true' : false,
                    }
                });
                successCount++;
            }
            return {
                success: true,
                message: `${successCount} étudiants ont été créés dans Supabase Auth et enregistrés avec succès !`,
            };
        }
        catch (error) {
            console.error("❌ Erreur globale lors de l'importation des étudiants:", error);
            throw new common_1.BadRequestException("Échec de l'importation massive des étudiants.");
        }
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map