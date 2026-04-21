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
exports.EmploiService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
const xlsx = __importStar(require("xlsx"));
let EmploiService = class EmploiService {
    prisma;
    supabase;
    constructor(prisma, supabase) {
        this.prisma = prisma;
        this.supabase = supabase;
    }
    async importFromExcel(file) {
        const workbook = xlsx.read(file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawData = xlsx.utils.sheet_to_json(worksheet);
        const formattedData = rawData.map((row) => ({
            jour: row.Jour ? String(row.Jour).trim() : 'Dimanche',
            heureDebut: this.convertTimeToDate(this.parseTime(row.Heure_Debut)),
            heureFin: this.convertTimeToDate(this.parseTime(row.Heure_Fin)),
            salle: row.Salle.toString(),
            section: row.Section ? String(row.Section).trim() : null,
            situation: row.Situation.toString(),
            specialite: row.Specialite || null,
            matiereId: parseInt(row.MatiereId),
            professeurId: row.Id_Prof ? String(row.Id_Prof).trim() : null,
            typeSeance: row.Type ? String(row.Type) : 'Cours',
        }));
        return await this.prisma.emploi_du_temps.createMany({
            data: formattedData,
            skipDuplicates: true,
        });
    }
    mapDayToNumber(day) {
        const days = { 'Dimanche': 0, 'Lundi': 1, 'Mardi': 2, 'Mercredi': 3, 'Jeudi': 4 };
        return days[day] ?? 0;
    }
    async getStudentSchedule(studentId) {
        const student = await this.prisma.etudiant.findUnique({
            where: { auth_id: studentId },
            select: { situation: true, specialite: true, groupe: true, section: true }
        });
        if (!student)
            throw new common_1.NotFoundException('Étudiant non trouvé');
        const schedule = await this.prisma.emploi_du_temps.findMany({
            where: {
                situation: student.situation,
                AND: [
                    {
                        OR: [{ section: student.section }, { section: null }]
                    },
                    {
                        OR: [{ specialite: student.specialite }, { specialite: null }]
                    },
                    {
                        groupe: { has: String(student.groupe) }
                    }
                ]
            },
            include: {
                matiere: { select: { nom_matiere: true } },
                professeur: { select: { nom: true, prenom: true } }
            },
            orderBy: { heureDebut: 'asc' }
        });
        const daysOrder = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi'];
        const groupedSchedule = schedule.reduce((acc, item) => {
            const day = item.jour;
            if (!acc[day])
                acc[day] = [];
            acc[day].push({
                id: item.id,
                heureDebut: item.heureDebut,
                heureFin: item.heureFin,
                salle: item.salle,
                typeSeance: item.typeSeance,
                nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
                nomProfesseur: item.professeur
                    ? `M. ${item.professeur.nom} ${item.professeur.prenom}`.trim()
                    : 'Enseignant non assigné'
            });
            return acc;
        }, {});
        return daysOrder
            .filter(day => groupedSchedule[day] && groupedSchedule[day].length > 0)
            .map(day => ({
            jour: day,
            seances: groupedSchedule[day]
        }));
    }
    parseTime(value) {
        if (!value)
            return "00:00:00";
        if (value instanceof Date) {
            const hours = value.getHours().toString().padStart(2, '0');
            const minutes = value.getMinutes().toString().padStart(2, '0');
            return `${hours}:${minutes}:00`;
        }
        if (typeof value === 'number') {
            const totalSeconds = Math.round(value * 24 * 3600);
            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`;
        }
        if (typeof value === 'string') {
            let timeStr = value.trim();
            if (timeStr.toLowerCase().includes('am') || timeStr.toLowerCase().includes('pm')) {
                const parts = timeStr.split(/\s+/);
                let [hours, minutes] = parts[0].split(':');
                const modifier = parts[1]?.toLowerCase();
                if (hours === '12')
                    hours = '00';
                if (modifier === 'pm')
                    hours = (parseInt(hours, 10) + 12).toString();
                return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}:00`;
            }
            if (timeStr.includes(':')) {
                const parts = timeStr.split(':');
                return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}:00`;
            }
        }
        return "00:00:00";
    }
    convertTimeToDate(timeStr) {
        const [hours, minutes] = timeStr.split(':').map(Number);
        const date = new Date(1970, 0, 1);
        date.setHours(hours, minutes, 0, 0);
        return date;
    }
    async importExamsFromExcel(file) {
        const workbook = xlsx.read(file.buffer, { type: 'buffer', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawData = xlsx.utils.sheet_to_json(worksheet);
        const formattedExams = rawData.map((row) => {
            let examDate;
            if (row.Date instanceof Date) {
                examDate = row.Date;
            }
            else if (typeof row.Date === 'number') {
                examDate = new Date(Math.round((row.Date - 25569) * 86400 * 1000));
            }
            else if (typeof row.Date === 'string') {
                examDate = new Date(row.Date);
            }
            else {
                examDate = new Date();
            }
            if (isNaN(examDate.getTime())) {
                examDate = new Date();
            }
            return {
                date: examDate,
                heureDebut: this.convertTimeToDate(this.parseTime(row.Heure_Debut)),
                heureFin: this.convertTimeToDate(this.parseTime(row.Heure_Fin)),
                salle: row.Salle ? row.Salle.toString() : 'N/A',
                type: row.Type ? String(row.Type) : 'EMD',
                situation: row.Situation ? row.Situation.toString() : '',
                specialite: row.Specialite || null,
                matiereId: parseInt(row.MatiereId),
            };
        });
        return await this.prisma.examen.createMany({
            data: formattedExams,
            skipDuplicates: true,
        });
    }
    async getStudentExams(studentId) {
        const student = await this.prisma.etudiant.findUnique({
            where: { auth_id: studentId },
            select: { situation: true, specialite: true }
        });
        if (!student)
            throw new common_1.NotFoundException('Étudiant non trouvé');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const exams = await this.prisma.examen.findMany({
            where: {
                situation: student.situation,
                type: 'EMD',
                OR: [
                    { specialite: student.specialite },
                    { specialite: null }
                ],
                date: {
                    gte: today,
                },
            },
            include: {
                matiere: { select: { nom_matiere: true } }
            },
            orderBy: { date: 'asc' }
        });
        if (exams.length === 0) {
            return [];
        }
        const groupedExams = exams.reduce((acc, exam) => {
            const dateKey = new Date(exam.date).toLocaleDateString('en-CA');
            if (!acc[dateKey])
                acc[dateKey] = [];
            acc[dateKey].push({
                id: exam.id,
                heureDebut: exam.heureDebut,
                heureFin: exam.heureFin,
                salle: exam.salle,
                nomMatiere: exam.matiere?.nom_matiere || 'Matière inconnue',
            });
            return acc;
        }, {});
        return Object.keys(groupedExams).map(date => ({
            date: date,
            examens: groupedExams[date]
        }));
    }
    async getStudentExamsRemplacement(studentId) {
        const student = await this.prisma.etudiant.findUnique({
            where: { auth_id: studentId },
            select: { situation: true, specialite: true }
        });
        if (!student)
            throw new common_1.NotFoundException('Étudiant non trouvé');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const exams = await this.prisma.examen.findMany({
            where: {
                situation: student.situation,
                type: 'REMPLACEMENT',
                OR: [
                    { specialite: student.specialite },
                    { specialite: null }
                ],
                date: {
                    gte: today,
                },
            },
            include: {
                matiere: { select: { nom_matiere: true } }
            },
            orderBy: { date: 'asc' }
        });
        if (exams.length === 0) {
            return [];
        }
        const groupedRemplacements = exams.reduce((acc, item) => {
            const dateKey = new Date(item.date).toLocaleDateString('en-CA');
            if (!acc[dateKey])
                acc[dateKey] = [];
            const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
            const dayName = days[new Date(item.date).getDay()];
            acc[dateKey].push({
                id: item.id,
                jourNom: dayName,
                heureDebut: item.heureDebut,
                heureFin: item.heureFin,
                salle: item.salle,
                type: item.type,
                nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
            });
            return acc;
        }, {});
        return Object.keys(groupedRemplacements).map(date => ({
            date: date,
            remplacements: groupedRemplacements[date]
        }));
    }
    async getProfessorSchedule(authId) {
        const professor = await this.prisma.professeur.findUnique({
            where: { auth_id: authId },
            select: { nom: true, prenom: true }
        });
        if (!professor) {
            throw new common_1.NotFoundException("Enseignant non trouvé.");
        }
        const schedule = await this.prisma.emploi_du_temps.findMany({
            where: { professeurId: authId },
            include: {
                matiere: { select: { nom_matiere: true } }
            },
            orderBy: [
                { jour: 'asc' },
                { heureDebut: 'asc' }
            ]
        });
        const daysOrder = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi'];
        const groupedSchedule = schedule.reduce((acc, item) => {
            const day = item.jour;
            if (!acc[day])
                acc[day] = [];
            acc[day].push({
                id: item.id,
                heureDebut: item.heureDebut,
                heureFin: item.heureFin,
                salle: item.salle,
                typeSeance: item.typeSeance,
                situation: item.situation,
                specialite: item.specialite,
                section: item.section,
                groupe: item.groupe,
                nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
            });
            return acc;
        }, {});
        return daysOrder
            .filter(day => groupedSchedule[day] && groupedSchedule[day].length > 0)
            .map(day => ({
            jour: day,
            seances: groupedSchedule[day],
            nomCompletProf: `${professor.nom} ${professor.prenom}`
        }));
    }
    async getProfessorExams(authId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const exams = await this.prisma.examen.findMany({
            where: {
                AND: [
                    { type: "EMD" },
                    { OR: [{ responsables: { has: authId } }, { surveillances: { has: authId } }] },
                    { date: { gte: today } }
                ],
            },
            include: { matiere: { select: { nom_matiere: true } } },
            orderBy: { date: 'asc' }
        });
        if (exams.length === 0)
            return [];
        return this.formatAndGroupActivities(exams, authId);
    }
    async getProfessorRemplacements(authId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const remplacements = await this.prisma.examen.findMany({
            where: {
                AND: [
                    { type: "REMPLACEMENT" },
                    { OR: [{ responsables: { has: authId } }, { surveillances: { has: authId } }] },
                    { date: { gte: today } }
                ],
            },
            include: { matiere: { select: { nom_matiere: true } } },
            orderBy: { date: 'asc' }
        });
        if (remplacements.length === 0)
            return [];
        return this.formatAndGroupActivities(remplacements, authId);
    }
    async formatAndGroupActivities(activities, authId) {
        if (activities.length === 0)
            return [];
        const allInvolvedIds = [...new Set(activities.flatMap(e => [...e.responsables, ...e.surveillances]))];
        const profNamesMap = await this.prisma.professeur.findMany({
            where: { auth_id: { in: allInvolvedIds } },
            select: { auth_id: true, nom: true, prenom: true }
        });
        const namesDict = {};
        profNamesMap.forEach(p => {
            namesDict[p.auth_id] = `M. ${p.nom} ${p.prenom}`;
        });
        const grouped = activities.reduce((acc, item) => {
            const dateKey = new Date(item.date).toLocaleDateString('en-CA');
            if (!acc[dateKey])
                acc[dateKey] = [];
            acc[dateKey].push({
                id: item.id,
                heureDebut: item.heureDebut,
                heureFin: item.heureFin,
                matiere: item.matiere.nom_matiere,
                salle: item.salle,
                promo: item.situation,
                specialite: item.specialite,
                role: item.responsables.includes(authId) ? 'Responsable' : 'Surveillant',
                tousResponsables: item.responsables.map((id) => namesDict[id] || "Inconnu"),
                tousSurveillants: item.surveillances.map((id) => namesDict[id] || "Inconnu"),
            });
            return acc;
        }, {});
        return Object.keys(grouped).map(date => ({
            date: date,
            activites: grouped[date]
        }));
    }
};
exports.EmploiService = EmploiService;
exports.EmploiService = EmploiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, supabase_service_1.SupabaseService])
], EmploiService);
//# sourceMappingURL=emploi.service.js.map