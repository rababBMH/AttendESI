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
};
exports.AbsenceService = AbsenceService;
exports.AbsenceService = AbsenceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AbsenceService);
//# sourceMappingURL=absence.service.js.map