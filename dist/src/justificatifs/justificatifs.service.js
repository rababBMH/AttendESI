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
exports.JustificatifsService = exports.SupabaseServiceJ = void 0;
const common_1 = require("@nestjs/common");
const supabase_js_1 = require("@supabase/supabase-js");
const prisma_service_1 = require("../prisma.service");
let SupabaseServiceJ = class SupabaseServiceJ {
    supabase;
    constructor() {
        this.supabase = (0, supabase_js_1.createClient)(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    }
    async uploadFile(file, bucket) {
        const fileExt = file.originalname.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `justificatifs/${fileName}`;
        const { data, error } = await this.supabase.storage
            .from(bucket)
            .upload(filePath, file.buffer, {
            contentType: file.mimetype,
            upsert: false
        });
        if (error)
            throw new Error(`Supabase upload error: ${error.message}`);
        const { data: urlData } = this.supabase.storage
            .from(bucket)
            .getPublicUrl(filePath);
        return urlData.publicUrl;
    }
};
exports.SupabaseServiceJ = SupabaseServiceJ;
exports.SupabaseServiceJ = SupabaseServiceJ = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], SupabaseServiceJ);
let JustificatifsService = class JustificatifsService {
    prisma;
    supabase;
    constructor(prisma) {
        this.prisma = prisma;
        this.supabase = (0, supabase_js_1.createClient)(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
    }
    async uploadFileToStorage(file, bucket) {
        const fileExt = file.originalname.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `justificatifs/${fileName}`;
        const { error } = await this.supabase.storage
            .from(bucket)
            .upload(filePath, file.buffer, { contentType: file.mimetype });
        if (error)
            throw new Error(`Supabase upload error: ${error.message}`);
        const { data: urlData } = this.supabase.storage.from(bucket).getPublicUrl(filePath);
        return urlData.publicUrl;
    }
    async submitJustificatif(dto, fileUrl, authId) {
        let finalMatiereIds = [];
        if (dto.matiereIds) {
            if (Array.isArray(dto.matiereIds)) {
                finalMatiereIds = dto.matiereIds.map(id => parseInt(id, 10)).filter(id => !isNaN(id));
            }
            else if (typeof dto.matiereIds === 'string') {
                finalMatiereIds = dto.matiereIds.split(',').map(id => parseInt(id.trim(), 10)).filter(id => !isNaN(id));
            }
            else {
                const singleId = parseInt(dto.matiereIds, 10);
                if (!isNaN(singleId))
                    finalMatiereIds = [singleId];
            }
        }
        if (finalMatiereIds.length === 0) {
            throw new Error("Aucun identifiant de matière valide n'a été fourni (matiereIds est vide ou NaN).");
        }
        return await this.prisma.justificatif.create({
            data: {
                matiereIds: finalMatiereIds,
                dateAbsenceDebut: new Date(dto.dateAbsenceDebut),
                dateAbsenceFin: new Date(dto.dateAbsenceFin),
                typeJustification: dto.typeJustification,
                raison: dto.raison,
                status: "En Attente",
                fileUrl: fileUrl,
                studentAuthId: authId,
            },
        });
    }
    async updateJustificatif(id, dto, authId, fileUrl) {
        const justificatif = await this.prisma.justificatif.findFirst({
            where: { id, studentAuthId: authId },
        });
        if (!justificatif) {
            throw new common_1.NotFoundException('Justificatif non trouvé ou accès non autorisé');
        }
        let finalIds = [];
        if (dto.matiereIds) {
            const rawIds = Array.isArray(dto.matiereIds) ? dto.matiereIds : [dto.matiereIds];
            finalIds = rawIds.map(id => parseInt(id, 10)).filter(id => !isNaN(id));
        }
        return await this.prisma.justificatif.update({
            where: { id },
            data: {
                matiereIds: finalIds.length > 0 ? finalIds : justificatif.matiereIds,
                raison: dto.raison,
                typeJustification: dto.typeJustification,
                dateAbsenceDebut: dto.dateAbsenceDebut ? new Date(dto.dateAbsenceDebut) : justificatif.dateAbsenceDebut,
                dateAbsenceFin: dto.dateAbsenceFin ? new Date(dto.dateAbsenceFin) : justificatif.dateAbsenceFin,
                status: "En Attente",
                fileUrl: fileUrl
            },
        });
    }
    async deleteJustificatif(id, authId) {
        const justificatif = await this.prisma.justificatif.findFirst({
            where: { id, studentAuthId: authId },
        });
        if (!justificatif) {
            throw new Error('Impossible de supprimer : justificatif introuvable');
        }
        return await this.prisma.justificatif.delete({
            where: { id },
        });
    }
    async findByStudent(authId) {
        const justificatifs = await this.prisma.justificatif.findMany({
            where: { studentAuthId: authId },
            orderBy: { createdAt: 'desc' },
        });
        const allMatiereIds = [...new Set(justificatifs.flatMap(j => j.matiereIds))];
        const matieres = await this.prisma.matiere.findMany({
            where: { id: { in: allMatiereIds } },
            select: { id: true, nom_matiere: true }
        });
        const matiereMap = new Map(matieres.map(m => [m.id, m.nom_matiere]));
        return justificatifs.map(j => ({
            id: j.id,
            dateAbsenceDebut: j.dateAbsenceDebut,
            dateAbsenceFin: j.dateAbsenceFin,
            typeJustification: j.typeJustification,
            raison: j.raison,
            status: j.status,
            createdAt: j.createdAt,
            commentaire: j.commentaire,
            fileUrl: j.fileUrl,
            detailsMatieres: j.matiereIds.map(id => ({
                id: id,
                nom: matiereMap.get(id) || `Matière inconnue (${id})`
            }))
        }));
    }
    async getMatieresBySituation(studentId) {
        const student = await this.prisma.etudiant.findUnique({
            where: { auth_id: studentId },
            select: { situation: true, specialite: true }
        });
        if (!student)
            throw new common_1.NotFoundException('Étudiant non trouvé');
        return await this.prisma.matiere.findMany({
            where: {
                situation: student.situation,
                OR: [
                    { specialite: { has: student.specialite } },
                    { specialite: { isEmpty: true } }
                ]
            },
            orderBy: { nom_matiere: "asc" }
        });
    }
    async getNiveauxVisibles(authId) {
        const scolarite = await this.prisma.serviceScolarite.findFirst({
            where: { auth_id: authId },
            select: { niveaux_autorises: true, cycle_responsable: true },
        });
        if (!scolarite)
            throw new common_1.NotFoundException('Compte scolarité introuvable');
        const niveauxAutorises = scolarite.niveaux_autorises.length > 0
            ? scolarite.niveaux_autorises
            : await this.prisma.etudiant
                .findMany({
                select: { situation: true },
                distinct: ['situation'],
                where: { situation: { not: null } },
            })
                .then((e) => e.map((x) => x.situation));
        const cycleResponsable = scolarite.cycle_responsable;
        const cycleSuperieur = niveauxAutorises.filter((n) => n.toLowerCase().includes('cs'));
        const cyclePreparatoire = niveauxAutorises.filter((n) => n.toLowerCase().includes('cpi') || n.toLowerCase().includes('cp'));
        return cycleResponsable === 'SUPERIEUR'
            ? cycleSuperieur
            : cycleResponsable === 'PREPARATOIRE'
                ? cyclePreparatoire
                : niveauxAutorises;
    }
    async getGraphiqueJustification(authId, typeSeance) {
        const niveauxVisibles = await this.getNiveauxVisibles(authId);
        const authIdsVisibles = await this.prisma.etudiant
            .findMany({
            where: { situation: { in: niveauxVisibles } },
            select: { auth_id: true },
        })
            .then((e) => e.map((x) => x.auth_id).filter((id) => !!id));
        const whereBase = {
            studentAuthId: { in: authIdsVisibles },
            ...(typeSeance ? { typeJustification: typeSeance } : {}),
        };
        const [totalJustifies, totalEnAttente, totalRejetes] = await Promise.all([
            this.prisma.justificatif.count({ where: { ...whereBase, status: 'VALIDE' } }),
            this.prisma.justificatif.count({ where: { ...whereBase, status: 'EN_ATTENTE' } }),
            this.prisma.justificatif.count({ where: { ...whereBase, status: 'REJETE' } }),
        ]);
        const total = totalJustifies + totalEnAttente + totalRejetes;
        const pct = (val) => total > 0 ? Math.round((val / total) * 100) : 0;
        return {
            type_seance_filtre: typeSeance ?? 'Tous',
            types_disponibles: ['EXAMEN', 'SEANCE_NORMALE'],
            total_justificatifs: total,
            graphique_justification: {
                justifie: pct(totalJustifies),
                en_attente: pct(totalEnAttente),
                rejete: pct(totalRejetes),
                non_justifie: 100 - pct(totalJustifies),
            },
        };
    }
    async getAllJustificatifs(authId, search, date) {
        const niveauxVisibles = await this.getNiveauxVisibles(authId);
        const etudiants = await this.prisma.etudiant.findMany({
            where: { situation: { in: niveauxVisibles } },
            select: {
                auth_id: true,
                nom: true,
                prenom: true,
                situation: true,
                email: true,
            },
        });
        const authIdsAutorises = etudiants
            .map((e) => e.auth_id)
            .filter((id) => !!id);
        const justificatifs = await this.prisma.justificatif.findMany({
            where: {
                studentAuthId: { in: authIdsAutorises },
                ...(date && {
                    dateAbsenceDebut: {
                        gte: new Date(date),
                        lt: new Date(new Date(date).setDate(new Date(date).getDate() + 1)),
                    },
                }),
            },
            orderBy: { createdAt: 'desc' },
        });
        const allMatiereIds = [...new Set(justificatifs.flatMap((j) => j.matiereIds))];
        const matieres = await this.prisma.matiere.findMany({
            where: { id: { in: allMatiereIds } },
            select: { id: true, nom_matiere: true },
        });
        const matiereMap = new Map(matieres.map((m) => [m.id, m.nom_matiere]));
        const result = [];
        for (const j of justificatifs) {
            const etudiant = etudiants.find((e) => e.auth_id === j.studentAuthId);
            if (search && etudiant) {
                const fullName = `${etudiant.nom} ${etudiant.prenom}`.toLowerCase();
                if (!fullName.includes(search.toLowerCase()))
                    continue;
            }
            result.push({
                id: j.id,
                nom_etudiant: etudiant ? `${etudiant.nom} ${etudiant.prenom}` : 'Inconnu',
                email: etudiant?.email ?? null,
                niveau: etudiant?.situation ?? null,
                modules: j.matiereIds.map((id) => matiereMap.get(id) ?? `Matière #${id}`),
                date_absence_debut: j.dateAbsenceDebut,
                date_absence_fin: j.dateAbsenceFin,
                date_soumission: j.createdAt,
                type: j.typeJustification,
                status: j.status,
                commentaire: j.commentaire ?? null,
            });
        }
        return result;
    }
    async getJustificatifDetails(authId, id) {
        const niveauxVisibles = await this.getNiveauxVisibles(authId);
        const j = await this.prisma.justificatif.findUnique({ where: { id } });
        if (!j)
            throw new common_1.NotFoundException('Justificatif introuvable');
        const etudiant = await this.prisma.etudiant.findFirst({
            where: { auth_id: j.studentAuthId },
            select: { nom: true, prenom: true, email: true, situation: true },
        });
        if (etudiant?.situation && !niveauxVisibles.includes(etudiant.situation)) {
            throw new common_1.NotFoundException('Accès refusé pour ce justificatif');
        }
        const matieres = await this.prisma.matiere.findMany({
            where: { id: { in: j.matiereIds } },
            select: { id: true, nom_matiere: true },
        });
        const nomsModules = matieres.map((m) => m.nom_matiere);
        return {
            id: j.id,
            etudiant: {
                nom_complet: etudiant ? `${etudiant.nom} ${etudiant.prenom}` : 'Inconnu',
                email: etudiant?.email ?? null,
                niveau: etudiant?.situation ?? null,
            },
            absence: {
                modules: nomsModules,
                type: j.typeJustification,
                date_absence_debut: j.dateAbsenceDebut,
                date_absence_fin: j.dateAbsenceFin,
                date_soumission: j.createdAt,
            },
            description: j.raison,
            document_url: j.fileUrl,
            status: j.status,
            commentaire: j.commentaire ?? null,
        };
    }
    async validerJustificatif(id, commentaire) {
        const j = await this.prisma.justificatif.findUnique({ where: { id } });
        if (!j)
            throw new common_1.NotFoundException('Justificatif introuvable');
        return this.prisma.justificatif.update({
            where: { id },
            data: {
                status: 'VALIDE',
                ...(commentaire !== undefined && { commentaire }),
            },
        });
    }
    async refuserJustificatif(id, commentaire) {
        const j = await this.prisma.justificatif.findUnique({ where: { id } });
        if (!j)
            throw new common_1.NotFoundException('Justificatif introuvable');
        return this.prisma.justificatif.update({
            where: { id },
            data: {
                status: 'REJETE',
                ...(commentaire !== undefined && { commentaire }),
            },
        });
    }
};
exports.JustificatifsService = JustificatifsService;
exports.JustificatifsService = JustificatifsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], JustificatifsService);
//# sourceMappingURL=justificatifs.service.js.map