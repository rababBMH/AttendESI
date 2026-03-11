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
exports.AbsenceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let AbsenceService = class AbsenceService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAccueil(authId) {
        const student = await this.prisma.etudiant.findUnique({
            where: { auth_id: authId },
            select: { nom: true, prenom: true, groupe: true },
        });
        if (!student)
            throw new common_1.NotFoundException('Étudiant non trouvé');
        const today = new Date();
        const jours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
        const mois = [
            'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
            'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
        ];
        const dateFormatted = `${jours[today.getDay()]}, ${today.getDate()} ${mois[today.getMonth()]}`;
        const absences = await this.prisma.absence.findMany({
            where: { authId },
            include: {
                matiere: true,
            },
        });
        const justificatifs = await this.prisma.justificatif.findMany({
            where: { studentAuthId: authId, status: 'ACCEPTE' },
        });
        const matieresMap = new Map();
        absences.forEach((abs) => {
            if (!matieresMap.has(abs.matiereId)) {
                matieresMap.set(abs.matiereId, abs.matiere);
            }
        });
        const taux_absence_par_module = Array.from(matieresMap.values()).map((matiere) => {
            const absencesMatiere = absences.filter((a) => a.matiereId === matiere.id);
            const justifiesMatiere = justificatifs.filter((j) => j.matiere === matiere.nom_matiere);
            const totalAbsences = absencesMatiere.length;
            const absencesJustifiees = justifiesMatiere.length;
            const totalSeancesMatiere = matiere.nombre_exclus || 15;
            const tauxTotal = Math.round((totalAbsences / totalSeancesMatiere) * 100);
            const tauxJustifie = Math.round((absencesJustifiees / totalSeancesMatiere) * 100);
            return {
                matiere: matiere.nom_matiere,
                total_absences: totalAbsences,
                absences_justifiees: absencesJustifiees,
                taux_total: tauxTotal,
                taux_justifie: tauxJustifie,
                critique: totalAbsences >= Math.ceil(totalSeancesMatiere * 0.25),
            };
        });
        return {
            etudiant: {
                nom: student.nom,
                prenom: student.prenom,
                groupe: student.groupe,
            },
            date_aujourdhui: dateFormatted,
            taux_absence_par_module,
        };
    }
    async getNiveaux() {
        const etudiants = await this.prisma.etudiant.findMany({
            select: { specialite: true },
            distinct: ['specialite'],
            where: { specialite: { not: null } },
        });
        console.log('niveaux trouvés:', etudiants);
        return etudiants.map((e) => e.specialite);
    }
    async getGroupesByNiveau(niveau) {
        const niveauDecoded = decodeURIComponent(niveau).trim();
        console.log('niveau decoded:', niveauDecoded);
        const groupes = await this.prisma.etudiant.findMany({
            select: { groupe: true },
            distinct: ['groupe'],
            where: {
                specialite: {
                    equals: niveauDecoded,
                    mode: 'insensitive',
                },
            },
            orderBy: { groupe: 'asc' },
        });
        console.log('groupes:', groupes);
        return groupes.map((e) => e.groupe);
    }
    async getMatieresByGroupe(groupe) {
        const etudiant = await this.prisma.etudiant.findFirst({
            where: { groupe },
            select: { specialite: true },
        });
        console.log('specialite etudiant:', etudiant?.specialite);
        if (!etudiant?.specialite)
            return [];
        return this.prisma.matiere.findMany({
            where: {
                specialite: { has: etudiant.specialite },
            },
            select: { id: true, nom_matiere: true },
            orderBy: { nom_matiere: 'asc' },
        });
    }
    async getEtudiantsByGroupe(groupe) {
        return this.prisma.etudiant.findMany({
            where: { groupe },
            select: {
                id: true,
                nom: true,
                prenom: true,
                auth_id: true,
                specialite: true,
                groupe: true,
            },
            orderBy: { nom: 'asc' },
        });
    }
    async marquerAbsences(dto, absences) {
        const absents = absences.filter((a) => !a.present);
        const created = await Promise.all(absents.map((a) => this.prisma.absence.create({
            data: {
                matiereId: dto.matiereId,
                dateAbsence: new Date(dto.dateAbsence),
                authId: a.authId,
            },
        })));
        return {
            message: `${created.length} absence(s) enregistrée(s)`,
            absences: created,
        };
    }
    async getListeAbsencesParGroupe(groupe, matiereId) {
        const etudiants = await this.prisma.etudiant.findMany({
            where: { groupe },
            select: { id: true, nom: true, prenom: true, auth_id: true },
            orderBy: { nom: 'asc' },
        });
        return Promise.all(etudiants.map(async (etudiant) => {
            const totalAbsences = await this.prisma.absence.count({
                where: { authId: etudiant.auth_id, matiereId },
            });
            const matiere = await this.prisma.matiere.findUnique({
                where: { id: matiereId },
                select: { nom_matiere: true },
            });
            const absencesJustifiees = await this.prisma.justificatif.count({
                where: {
                    studentAuthId: etudiant.auth_id,
                    matiere: matiere?.nom_matiere,
                    status: 'ACCEPTE',
                },
            });
            return {
                id: etudiant.id,
                nom: etudiant.nom,
                prenom: etudiant.prenom,
                auth_id: etudiant.auth_id,
                total_absences: totalAbsences,
                absences_justifiees: absencesJustifiees,
            };
        }));
    }
    async modifierAbsence(id, dto) {
        const a = await this.prisma.absence.findUnique({ where: { id } });
        if (!a)
            throw new common_1.NotFoundException('Absence introuvable');
        return this.prisma.absence.update({
            where: { id },
            data: {
                ...(dto.matiereId && { matiereId: dto.matiereId }),
                ...(dto.dateAbsence && { dateAbsence: new Date(dto.dateAbsence) }),
            },
        });
    }
};
exports.AbsenceService = AbsenceService;
exports.AbsenceService = AbsenceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AbsenceService);
//# sourceMappingURL=absence.service.js.map