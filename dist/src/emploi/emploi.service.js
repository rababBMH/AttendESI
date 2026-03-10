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
            jour: this.mapDayToNumber(row.Jour),
            heureDebut: row.Heure_Debut.toString(),
            heureFin: row.Heure_Fin.toString(),
            salle: row.Salle.toString(),
            situation: row.Situation.toString(),
            specialite: row.Specialite || null,
            matiereId: parseInt(row.MatiereId),
            professeurId: row.Id_Prof ? parseInt(row.Id_Prof) : null,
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
            select: { situation: true, specialite: true, groupe: true }
        });
        if (!student)
            throw new common_1.NotFoundException('Étudiant non trouvé');
        const schedule = await this.prisma.emploi_du_temps.findMany({
            where: {
                situation: student.situation,
                OR: [
                    { specialite: student.specialite },
                    { specialite: null }
                ],
            },
            include: {
                matiere: {
                    select: {
                        nom_matiere: true,
                    }
                },
                professeur: {
                    select: {
                        nom: true,
                        prenom: true,
                    }
                }
            },
            orderBy: { heureDebut: 'asc' }
        });
        return schedule.map(item => ({
            id: item.id,
            jour: item.jour,
            heureDebut: item.heureDebut,
            heureFin: item.heureFin,
            salle: item.salle,
            typeSeance: item.typeSeance,
            nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
            nomProfesseur: item.professeur
                ? `${item.professeur.nom} ${item.professeur.prenom}`.trim()
                : 'Enseignant non assigné'
        }));
    }
    async importExamsFromExcel(file) {
        const workbook = xlsx.read(file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawData = xlsx.utils.sheet_to_json(worksheet);
        const formattedExams = rawData.map((row) => ({
            date: new Date(row.Date),
            heureDebut: row.Heure_Debut.toString(),
            heureFin: row.Heure_Fin.toString(),
            salle: row.Salle.toString(),
            type: row.Type ? String(row.Type) : 'EMD',
            situation: row.Situation.toString(),
            specialite: row.Specialite || null,
            matiereId: parseInt(row.MatiereId),
        }));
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
                matiere: {
                    select: {
                        nom_matiere: true,
                    }
                }
            },
            orderBy: { date: 'asc' }
        });
        const getDayName = (date) => {
            const days = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
            return days[date.getDay()];
        };
        return exams.map(item => ({
            id: item.id,
            jour: getDayName(new Date(item.date)),
            date: item.date,
            heureDebut: item.heureDebut,
            heureFin: item.heureFin,
            salle: item.salle,
            type: item.type,
            nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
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
                matiere: {
                    select: {
                        nom_matiere: true,
                    }
                }
            },
            orderBy: { date: 'asc' }
        });
        const getDayName = (date) => {
            const days = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
            return days[date.getDay()];
        };
        return exams.map(item => ({
            id: item.id,
            jour: getDayName(new Date(item.date)),
            date: item.date,
            heureDebut: item.heureDebut,
            heureFin: item.heureFin,
            salle: item.salle,
            type: item.type,
            nomMatiere: item.matiere?.nom_matiere || 'Matière inconnue',
        }));
    }
};
exports.EmploiService = EmploiService;
exports.EmploiService = EmploiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, supabase_service_1.SupabaseService])
], EmploiService);
//# sourceMappingURL=emploi.service.js.map