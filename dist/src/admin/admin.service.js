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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const supabase_js_1 = require("@supabase/supabase-js");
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
        const today = new Date();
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
                        situation: niveau,
                        specialite: specialite,
                    },
                },
            },
        });
        return modules.map((m) => ({
            module: m.nom_matiere,
            count: m.absences.reduce((sum, rec) => sum + (rec.absences?.length || 0), 0),
        }));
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
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const formattedDate = today.toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
        const [absTodayRecs, absYesterdayRecs, totalChronic, allMatieres] = await Promise.all([
            this.prisma.absence.findMany({
                where: { dateAbsence: { gte: today }, typeSeance: "Séance normal" },
            }),
            this.prisma.absence.findMany({
                where: { dateAbsence: { gte: yesterday, lt: today }, typeSeance: "Séance normal" },
            }),
            this.prisma.etudiant.count({ where: { maladeCr: true } }),
            this.prisma.matiere.findMany({
                where: {
                    situation: niveau,
                    specialite: specialite ? { has: specialite } : undefined
                },
                include: {
                    absences: { where: { typeSeance: "Séance normal" } }
                },
            }),
        ]);
        const countToday = absTodayRecs.reduce((sum, r) => sum + (r.absences?.length || 0), 0);
        const countYesterday = absYesterdayRecs.reduce((sum, r) => sum + (r.absences?.length || 0), 0);
        let trendPercentage = "0%";
        let isUp = true;
        isUp = countToday >= countYesterday;
        if (countYesterday > 0) {
            const difference = (countToday / countYesterday);
            const difference2 = (countYesterday / countToday);
            let rawPercentage = Math.round((difference) * 100);
            let rawPercentage2 = Math.round((difference2) * 100);
            if (rawPercentage > 100)
                rawPercentage = rawPercentage2;
            trendPercentage = `${rawPercentage}%`;
        }
        else {
            if (countToday > 0) {
                trendPercentage = "100%";
                isUp = true;
            }
            else {
                trendPercentage = "0%";
                isUp = false;
            }
        }
        let nearExclusionCount = 0;
        allMatieres.forEach((m) => {
            const studentMap = {};
            m.absences.forEach((rec) => {
                rec.absences.forEach((id) => {
                    studentMap[id] = (studentMap[id] || 0) + 1;
                });
            });
            Object.values(studentMap).forEach((count) => {
                if (count >= m.nombre_exclus - 1 && count < m.nombre_exclus) {
                    nearExclusionCount++;
                }
            });
        });
        const chartData = await this.getAbsencesByModules(niveau, specialite);
        const allAttendanceRecords = await this.prisma.absence.findMany({
            where: { typeSeance: "Séance normal" }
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
            const rateValue = (totalAbsencesCount / totalCheckIns) * 100;
            globalRate = rateValue.toFixed(1) + "%";
        }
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
            fullName: `${a.nom} ${a.prenom}`,
            matricule: a.matricule,
            email: a.email,
            specialite: a.specialite,
            groupe: a.groupe,
            lastNiveau: a.situation,
            maladieCr: a.maladeCr,
            archiveDate: a.dateArchived.toLocaleDateString('fr-FR'),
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
        if (updateData.password) {
            await supabaseAdmin.auth.admin.updateUserById(authId, { password: updateData.password });
        }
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
                modules: matieres.map((m) => m.nom_matiere).join('\n'),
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
                let modulesList = "Aucun module";
                if (archivedProf.authId) {
                    const matieres = await this.prisma.matiere.findMany({
                        where: {
                            professors_auth_ids: {
                                has: archivedProf.authId,
                            },
                        },
                        select: { nom_matiere: true },
                    });
                    if (matieres.length > 0) {
                        modulesList = matieres.map((m) => m.nom_matiere).join('\n');
                    }
                }
                return {
                    ...archivedProf,
                    modules: modulesList,
                };
            }));
            return results;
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
                    authId: enseignant.auth_id,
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
                where: { authId: auth_id },
            });
            if (!archivedProf) {
                throw new Error("Enseignant non trouvé dans l'archive");
            }
            const restored = await tx.professeur.create({
                data: {
                    auth_id: archivedProf.authId,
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
                where: { authId: archivedProf.authId },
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
            if (authError)
                throw new Error(`Erreur Supabase: ${authError.message}`);
            const prof = await tx.professeur.create({
                data: {
                    auth_id: authUser.user.id,
                    nom: data.nom,
                    prenom: data.prenom,
                    email: data.email,
                    willaya_naiss: data.willayaNaiss || "Unknown",
                    date_naissance: data.dateNaissance ? new Date(data.dateNaissance) : new Date(),
                    role: 'PROF',
                    description: data.description,
                },
            });
            return prof;
        });
    }
    async updateProfArchivees(authId, updateData) {
        if (updateData.password) {
            await supabaseAdmin.auth.admin.updateUserById(authId, { password: updateData.password });
        }
        return await this.prisma.archiveEnseignant.update({
            where: { authId: authId },
            data: {
                nom: updateData.nom,
                prenom: updateData.prenom,
                email: updateData.email,
                description: updateData.description,
            }
        });
    }
    async updateProfWithPassword(authId, updateData) {
        if (updateData.password) {
            await supabaseAdmin.auth.admin.updateUserById(authId, { password: updateData.password });
        }
        return await this.prisma.professeur.update({
            where: { auth_id: authId },
            data: {
                nom: updateData.nom,
                prenom: updateData.prenom,
                email: updateData.email,
                description: updateData.description,
            }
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
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map