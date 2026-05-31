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
exports.ScolariteFunctionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const supabase_service_1 = require("../auth-student/auth/supabase/supabase.service");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const supabase_js_1 = require("@supabase/supabase-js");
const uuid_1 = require("uuid");
const client_1 = require("@prisma/client");
const firebase_config_1 = require("../config/firebase.config");
const NIVEAUX_AVEC_SPECIALITE = ['2CS', '3CS'];
let ScolariteFunctionService = class ScolariteFunctionService {
    prisma;
    supabase;
    supabasec;
    constructor(prisma, supabase) {
        this.prisma = prisma;
        this.supabase = supabase;
        this.supabasec = (0, supabase_js_1.createClient)(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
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
    async getMatiereIds(situations) {
        if (situations.length === 0)
            return [];
        return this.prisma.matiere
            .findMany({
            where: { situation: { in: situations } },
            select: { id: true },
        })
            .then((m) => m.map((x) => x.id));
    }
    scaleVariation = (val) => {
        const scaled = Math.round(val / 10);
        return Math.max(-100, Math.min(100, scaled));
    };
    calcVariation(current, previous) {
        if (previous > 0) {
            return this.scaleVariation(Math.round(((current - previous) / previous) * 100));
        }
        return current > 0 ? 100 : 0;
    }
    async countAbsences(matiereIds, from, to, authIds) {
        const seances = await this.prisma.absence.findMany({
            where: {
                matiereId: { in: matiereIds },
                ...(from || to
                    ? {
                        dateAbsence: {
                            ...(from ? { gte: from } : {}),
                            ...(to ? { lt: to } : {}),
                        },
                    }
                    : {}),
            },
            select: { absences: true },
        });
        if (!authIds) {
            return seances.reduce((sum, s) => sum + s.absences.length, 0);
        }
        const authIdsSet = new Set(authIds);
        return seances.reduce((sum, s) => sum + s.absences.filter((id) => authIdsSet.has(id)).length, 0);
    }
    async getAbsencesDashboard(authId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const lastMonth = new Date(today);
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const scolarite = await this.prisma.serviceScolarite.findFirst({
            where: { auth_id: authId },
            select: { niveaux_autorises: true, nom: true, prenom: true, cycle_responsable: true },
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
        const niveauxVisibles = cycleResponsable === 'SUPERIEUR' ? cycleSuperieur :
            cycleResponsable === 'PREPARATOIRE' ? cyclePreparatoire :
                niveauxAutorises;
        const [authIdsVisibles, matiereIdsVisibles] = await Promise.all([
            this.prisma.etudiant
                .findMany({ where: { situation: { in: niveauxVisibles } }, select: { auth_id: true } })
                .then((e) => e.map((x) => x.auth_id).filter((id) => !!id)),
            this.getMatiereIds(niveauxVisibles),
        ]);
        const [absencesAujourdhui, absencesHier, totalAbsences, absencesMoisDernier, justificatifsEnAttente, matieres, etudiantsParNiveau,] = await Promise.all([
            this.countAbsences(matiereIdsVisibles, today, tomorrow, authIdsVisibles),
            this.countAbsences(matiereIdsVisibles, yesterday, today, authIdsVisibles),
            this.countAbsences(matiereIdsVisibles, undefined, undefined, authIdsVisibles),
            this.countAbsences(matiereIdsVisibles, lastMonth, today, authIdsVisibles),
            this.prisma.justificatif.count({
                where: {
                    studentAuthId: { in: authIdsVisibles },
                    status: 'En Attente',
                },
            }),
            this.prisma.matiere.findMany({
                where: { situation: { in: niveauxVisibles } },
                select: { nombre_exclus: true, situation: true },
            }),
            Promise.all(niveauxVisibles.map(async (niveau) => ({
                niveau,
                count: await this.prisma.etudiant.count({ where: { situation: niveau } }),
            }))),
        ]);
        const nbEtudiantsMap = Object.fromEntries(etudiantsParNiveau.map((e) => [e.niveau, e.count]));
        const totalEtudiants = etudiantsParNiveau.reduce((sum, e) => sum + e.count, 0);
        const capaciteMax = niveauxVisibles.reduce((total, niveau) => {
            const matieresNiveau = matieres.filter((m) => m.situation === niveau);
            const nbEtudiants = nbEtudiantsMap[niveau] ?? 0;
            const exclusNiveau = matieresNiveau.reduce((sum, m) => sum + (m.nombre_exclus ?? 0), 0);
            return total + (nbEtudiants * exclusNiveau);
        }, 0);
        const tauxAbsenceGlobal = capaciteMax > 0
            ? parseFloat(((totalAbsences / capaciteMax) * 100).toFixed(1))
            : 0;
        const variationHier = this.calcVariation(absencesAujourdhui, absencesHier);
        const variationMois = this.calcVariation(totalAbsences, absencesMoisDernier);
        const getStatsCycle = async (niveauxCycle) => {
            if (niveauxCycle.length === 0)
                return null;
            const [etudiantsCycle, matiereIdsCycle] = await Promise.all([
                this.prisma.etudiant.findMany({
                    where: { situation: { in: niveauxCycle } },
                    select: { auth_id: true, situation: true },
                }),
                this.getMatiereIds(niveauxCycle),
            ]);
            const authIdsOnly = etudiantsCycle
                .map((x) => x.auth_id)
                .filter((id) => !!id);
            if (authIdsOnly.length === 0)
                return null;
            const [totalCycle, aujourdhuiCycle, matieresCycle, justifValides, justifEnAttente] = await Promise.all([
                this.countAbsences(matiereIdsCycle, undefined, undefined, authIdsOnly),
                this.countAbsences(matiereIdsCycle, today, tomorrow, authIdsOnly),
                this.prisma.matiere.findMany({
                    where: { situation: { in: niveauxCycle } },
                    select: { nombre_exclus: true, situation: true },
                }),
                this.prisma.justificatif.count({
                    where: {
                        studentAuthId: { in: authIdsOnly },
                        status: 'Valide',
                    },
                }),
                this.prisma.justificatif.count({
                    where: {
                        studentAuthId: { in: authIdsOnly },
                        status: 'En Attente',
                    },
                }),
            ]);
            const etudiantsParNiveauCycle = await Promise.all(niveauxCycle.map(async (niveau) => ({
                niveau,
                count: await this.prisma.etudiant.count({ where: { situation: niveau } }),
            })));
            const nbEtudiantsMapCycle = Object.fromEntries(etudiantsParNiveauCycle.map((e) => [e.niveau, e.count]));
            const capaciteMaxCycle = niveauxCycle.reduce((total, niveau) => {
                const matieresNiveau = matieresCycle.filter((m) => m.situation === niveau);
                const nbEtudiants = nbEtudiantsMapCycle[niveau] ?? 0;
                const exclusNiveau = matieresNiveau.reduce((sum, m) => sum + (m.nombre_exclus ?? 0), 0);
                return total + (nbEtudiants * exclusNiveau);
            }, 0);
            const tauxCycle = capaciteMaxCycle > 0
                ? parseFloat(((totalCycle / capaciteMaxCycle) * 100).toFixed(1))
                : 0;
            const detailParNiveau = [];
            for (const niv of niveauxCycle) {
                const authIdsNiv = etudiantsCycle
                    .filter((x) => x.situation === niv)
                    .map((x) => x.auth_id)
                    .filter(Boolean);
                if (authIdsNiv.length === 0) {
                    detailParNiveau.push({
                        niveau: niv,
                        nb_etudiants: 0,
                        total_absences: 0,
                        absences_aujourdhui: 0,
                        taux_absence: '0%',
                        justificatifs_en_attente: 0,
                        justificatifs_valides: 0,
                    });
                    continue;
                }
                const matiereIdsNiv = await this.getMatiereIds([niv]);
                if (matiereIdsNiv.length === 0) {
                    detailParNiveau.push({
                        niveau: niv,
                        nb_etudiants: authIdsNiv.length,
                        total_absences: 0,
                        absences_aujourdhui: 0,
                        taux_absence: '0%',
                        justificatifs_en_attente: 0,
                        justificatifs_valides: 0,
                    });
                    continue;
                }
                const [totalNiv, aujourdhuiNiv, justifNivEnAttente, justifNivValides, matieresNiv] = await Promise.all([
                    this.countAbsences(matiereIdsNiv, undefined, undefined, authIdsNiv),
                    this.countAbsences(matiereIdsNiv, today, tomorrow, authIdsNiv),
                    this.prisma.justificatif.count({
                        where: {
                            studentAuthId: { in: authIdsNiv },
                            status: 'En Attente',
                        },
                    }),
                    this.prisma.justificatif.count({
                        where: {
                            studentAuthId: { in: authIdsNiv },
                            status: 'Valide',
                        },
                    }),
                    this.prisma.matiere.findMany({
                        where: { situation: niv },
                        select: { nombre_exclus: true },
                    }),
                ]);
                const exclusNiv = matieresNiv.reduce((sum, m) => sum + (m.nombre_exclus ?? 0), 0);
                const capaciteNiv = authIdsNiv.length * exclusNiv;
                const tauxNiv = capaciteNiv > 0
                    ? parseFloat(((totalNiv / capaciteNiv) * 100).toFixed(1))
                    : 0;
                detailParNiveau.push({
                    niveau: niv,
                    nb_etudiants: authIdsNiv.length,
                    total_absences: totalNiv,
                    absences_aujourdhui: aujourdhuiNiv,
                    taux_absence: `${tauxNiv}%`,
                    justificatifs_en_attente: justifNivEnAttente,
                    justificatifs_valides: justifNivValides,
                });
            }
            return {
                niveaux: niveauxCycle,
                nb_etudiants: authIdsOnly.length,
                total_absences: totalCycle,
                absences_aujourdhui: aujourdhuiCycle,
                taux_absence: `${tauxCycle}%`,
                justificatifs_valides: justifValides,
                justificatifs_en_attente: justifEnAttente,
                detail_par_niveau: detailParNiveau,
            };
        };
        const statsSup = cycleResponsable === 'SUPERIEUR' || cycleResponsable === null
            ? await getStatsCycle(cycleSuperieur) : null;
        const statsPrepa = cycleResponsable === 'PREPARATOIRE' || cycleResponsable === null
            ? await getStatsCycle(cyclePreparatoire) : null;
        return {
            utilisateur: { nom: scolarite.nom, prenom: scolarite.prenom },
            cycle_responsable: cycleResponsable ?? 'TOUS',
            niveaux_autorises: niveauxVisibles,
            niveaux_superieur: cycleSuperieur,
            niveaux_preparatoire: cyclePreparatoire,
            total_etudiants: totalEtudiants,
            absences_aujourdhui: absencesAujourdhui,
            variation_hier: `${variationHier >= 0 ? '+' : ''}${variationHier}% vs hier`,
            taux_absence_global: `${tauxAbsenceGlobal}%`,
            variation_mois: `${variationMois >= 0 ? '+' : ''}${variationMois}% vs mois dernier`,
            justificatifs_en_attente: justificatifsEnAttente,
            cycle_superieur: statsSup,
            cycle_preparatoire: statsPrepa,
        };
    }
    async getGraphiqueAbsences(authId, niveau) {
        const niveauxVisibles = await this.getNiveauxVisibles(authId);
        if (niveauxVisibles.length === 0) {
            return {
                niveau_filtre: niveau ?? 'Tous',
                niveaux_disponibles: [],
                total_absences: 0,
                graphique_absences: [],
            };
        }
        if (niveau && !niveauxVisibles.includes(niveau)) {
            throw new common_1.ForbiddenException(`Accès refusé : le niveau "${niveau}" ne fait pas partie de vos niveaux autorisés (${niveauxVisibles.join(', ')}).`);
        }
        const niveauValide = niveau && niveauxVisibles.includes(niveau) ? niveau : null;
        const niveauxGraphique = niveauValide ? [niveauValide] : niveauxVisibles;
        const authIdsVisibles = await this.prisma.etudiant
            .findMany({
            where: { situation: { in: niveauxGraphique } },
            select: { auth_id: true },
        })
            .then((e) => e.map((x) => x.auth_id).filter((id) => !!id));
        const matieresFiltrees = await this.prisma.matiere.findMany({
            where: niveauValide ? { situation: niveauValide } : undefined,
            select: { id: true, nom_matiere: true, situation: true },
        });
        if (authIdsVisibles.length === 0) {
            return {
                niveau_filtre: niveauValide ?? 'Tous',
                niveaux_disponibles: niveauxVisibles,
                total_absences: 0,
                graphique_absences: matieresFiltrees.map((m) => ({
                    matiere: m.nom_matiere,
                    count: 0,
                    pourcentage: '0.0%',
                })),
            };
        }
        const absencesParMatiere = [];
        for (const matiere of matieresFiltrees) {
            const rows = await this.prisma.absence.findMany({
                where: { matiereId: matiere.id },
                select: { absences: true },
            });
            const count = rows.reduce((total, row) => total + row.absences.filter((id) => authIdsVisibles.includes(id)).length, 0);
            absencesParMatiere.push({ matiereId: matiere.id, nom: matiere.nom_matiere, count });
        }
        absencesParMatiere.sort((a, b) => b.count - a.count);
        const totalAbsencesGraphique = absencesParMatiere.reduce((s, a) => s + a.count, 0);
        const graphiqueAbsences = absencesParMatiere.map((a) => {
            const pct = totalAbsencesGraphique > 0
                ? ((a.count / totalAbsencesGraphique) * 100).toFixed(1)
                : '0.0';
            return {
                matiere: a.nom,
                count: a.count,
                pourcentage: `${pct}%`,
            };
        });
        return {
            niveau_filtre: niveauValide ?? 'Tous',
            niveaux_disponibles: niveauxVisibles,
            total_absences: totalAbsencesGraphique,
            graphique_absences: graphiqueAbsences,
        };
    }
    async getScolariteProfile(authId) {
        const scolarite = await this.prisma.serviceScolarite.findFirst({
            where: { auth_id: authId },
            select: {
                nom: true,
                prenom: true,
                email: true,
                role: true,
                niveaux_autorises: true,
                cycle_responsable: true,
            },
        });
        if (!scolarite)
            throw new common_1.NotFoundException('Compte scolarité introuvable');
        const cycleLabel = scolarite.cycle_responsable
            ? scolarite.cycle_responsable.charAt(0).toUpperCase() +
                scolarite.cycle_responsable.slice(1).toLowerCase()
            : 'Tous';
        return {
            nom_complet: `${scolarite.prenom} ${scolarite.nom}`,
            email: scolarite.email,
            role: `Service de scolarité - Cycle ${cycleLabel}`,
            etablissement: "École Supérieure d'Informatique – ESI",
            statut: 'Actif',
            niveaux_autorises: scolarite.niveaux_autorises,
            cycle_responsable: scolarite.cycle_responsable ?? 'TOUS',
        };
    }
    async uploadTempFiles(files) {
        if (!files || files.length === 0) {
            throw new common_1.BadRequestException('Aucun fichier fourni');
        }
        const tempDir = './uploads/contact/temp';
        if (!fs.existsSync(tempDir))
            fs.mkdirSync(tempDir, { recursive: true });
        const results = [];
        for (const file of files) {
            const buffer = file.buffer;
            const isJpeg = buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
            const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
            const isPdf = buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46;
            if (!isJpeg && !isPng && !isPdf) {
                throw new common_1.BadRequestException(`Fichier "${file.originalname}" invalide (PDF/JPG/PNG uniquement)`);
            }
            const ext = path.extname(file.originalname).toLowerCase();
            const filename = `${(0, uuid_1.v4)()}${ext}`;
            const filePath = path.join(tempDir, filename);
            const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');
            fs.writeFileSync(filePath, buffer);
            results.push({
                filename,
                originalName,
                url: `/uploads/contact/temp/${filename}`,
                size: file.size,
                mimetype: file.mimetype,
            });
        }
        return results;
    }
    async listTempFiles() {
        const tempDir = './uploads/contact/temp';
        if (!fs.existsSync(tempDir))
            return [];
        const files = fs.readdirSync(tempDir);
        if (files.length === 0)
            return [];
        const mimeMap = {
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
            '.pdf': 'application/pdf',
        };
        return files.map((filename) => {
            const filePath = path.join(tempDir, filename);
            const stats = fs.statSync(filePath);
            const ext = path.extname(filename).toLowerCase();
            return {
                filename,
                originalName: filename,
                url: `/uploads/contact/temp/${filename}`,
                size: stats.size,
                mimetype: mimeMap[ext] ?? 'application/octet-stream',
            };
        });
    }
    async deleteTempFile(filename) {
        if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
            throw new common_1.BadRequestException('Nom de fichier invalide');
        }
        const filePath = path.join('./uploads/contact/temp', filename);
        if (!fs.existsSync(filePath)) {
            throw new common_1.NotFoundException('Fichier temporaire introuvable');
        }
        fs.unlinkSync(filePath);
        return { message: 'Fichier supprimé avec succès' };
    }
    async clearTempFolder() {
        const tempDir = './uploads/contact/temp';
        if (!fs.existsSync(tempDir))
            return;
        const files = fs.readdirSync(tempDir);
        for (const file of files) {
            fs.unlinkSync(path.join(tempDir, file));
        }
    }
    async sendContact(files, sujet, description, authId) {
        const { senderName, role } = await this.getSenderInfo(authId);
        const finalDir = './uploads/contact/final';
        if (!fs.existsSync(finalDir))
            fs.mkdirSync(finalDir, { recursive: true });
        if (files && files.length > 0) {
            for (const file of files) {
                const buffer = file.buffer;
                const isJpeg = buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
                const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47;
                const isPdf = buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46;
                if (!isJpeg && !isPng && !isPdf) {
                    throw new common_1.BadRequestException(`Fichier "${file.originalname}" invalide (PDF/JPG/PNG uniquement)`);
                }
                const ext = path.extname(file.originalname).toLowerCase();
                const filename = `${(0, uuid_1.v4)()}${ext}`;
                const filePath = path.join(finalDir, filename);
            }
        }
        const contact = await this.prisma.contact_admin.create({
            data: {
                sujet,
                description,
                senderName,
                authId,
                role,
                statut: 'non_lu',
                user: role === 'admin' ? 'admin' :
                    role === 'admin_scolarite' ? 'service scolarite' :
                        role,
            },
        });
        return {
            message: "Message envoyé avec succès à l'admin",
            contact,
        };
    }
    async getSenderInfo(authId) {
        const scolarite = await this.prisma.serviceScolarite.findFirst({
            where: { auth_id: authId },
        });
        if (scolarite) {
            return {
                senderName: `${scolarite.prenom} ${scolarite.nom}`,
                role: scolarite.role,
            };
        }
        throw new common_1.NotFoundException('Utilisateur (ServiceScolarite) introuvable');
    }
    async getGraphiqueJustification(authId, typeSeance) {
        const typeSeancePropre = typeSeance?.trim() || undefined;
        const niveauxVisibles = await this.getNiveauxVisibles(authId);
        const typeSeanceMap = {
            'EXAMEN': ['EMD'],
            'SEANCE_NORMALE': ['Séance normal'],
        };
        const typeJustificationMap = {
            'EXAMEN': ['EMD'],
            'SEANCE_NORMALE': ['Séance normal'],
        };
        const matiereIdsVisibles = await this.getMatiereIds(niveauxVisibles);
        if (matiereIdsVisibles.length === 0)
            return this.emptyGraphique(typeSeancePropre);
        const absencesRaw = await this.prisma.absence.findMany({
            where: {
                matiereId: { in: matiereIdsVisibles },
                ...(typeSeancePropre && typeSeanceMap[typeSeancePropre]
                    ? { typeSeance: { in: typeSeanceMap[typeSeancePropre] } }
                    : {}),
            },
            select: {
                absences: true,
                dateAbsence: true,
                typeSeance: true,
            },
        });
        const absencesParEtudiant = new Map();
        for (const seance of absencesRaw) {
            for (const id of seance.absences) {
                if (!id)
                    continue;
                absencesParEtudiant.set(id, (absencesParEtudiant.get(id) ?? 0) + 1);
            }
        }
        const totalAbsences = [...absencesParEtudiant.values()].reduce((sum, count) => sum + count, 0);
        if (totalAbsences === 0)
            return this.emptyGraphique(typeSeancePropre);
        const authIdsAbsents = [...absencesParEtudiant.keys()];
        const tousJustifs = await this.prisma.justificatif.findMany({
            where: {
                studentAuthId: { in: authIdsAbsents },
                ...(typeSeancePropre && typeJustificationMap[typeSeancePropre]
                    ? { typeJustification: { in: typeJustificationMap[typeSeancePropre] } }
                    : {}),
            },
            select: {
                studentAuthId: true,
                status: true,
                dateAbsenceDebut: true,
                dateAbsenceFin: true,
                typeJustification: true,
            },
        });
        const justifParEtudiant = new Map();
        for (const j of tousJustifs) {
            if (!j.studentAuthId || !j.dateAbsenceDebut || !j.dateAbsenceFin)
                continue;
            const existing = justifParEtudiant.get(j.studentAuthId) ?? [];
            existing.push({
                debut: new Date(j.dateAbsenceDebut),
                fin: new Date(j.dateAbsenceFin),
                status: j.status,
                typeJustification: j.typeJustification,
            });
            justifParEtudiant.set(j.studentAuthId, existing);
        }
        let totalJustifie = 0;
        let totalNonJustifie = 0;
        for (const seance of absencesRaw) {
            const dateAbsence = new Date(seance.dateAbsence);
            const typesJustifAcceptes = seance.typeSeance && typeJustificationMap[seance.typeSeance]
                ? typeJustificationMap[seance.typeSeance]
                : undefined;
            for (const id of seance.absences) {
                if (!id)
                    continue;
                const justifs = justifParEtudiant.get(id) ?? [];
                const estJustifiee = justifs.some((j) => dateAbsence >= j.debut &&
                    dateAbsence <= j.fin &&
                    (j.status === 'Valide') &&
                    (!typesJustifAcceptes || typesJustifAcceptes.includes(j.typeJustification)));
                if (estJustifiee)
                    totalJustifie++;
                else
                    totalNonJustifie++;
            }
        }
        const pct = (val) => Math.round((val / totalAbsences) * 100);
        return {
            type_seance_filtre: typeSeancePropre ?? 'Tous',
            types_disponibles: ['EXAMEN', 'SEANCE_NORMALE'],
            total_absences: totalAbsences,
            total_justifie: totalJustifie,
            total_non_justifie: totalNonJustifie,
            graphique_justification: {
                justifie: pct(totalJustifie),
                non_justifie: pct(totalNonJustifie),
            },
        };
    }
    emptyGraphique(typeSeance) {
        return {
            type_seance_filtre: typeSeance ?? 'Tous',
            types_disponibles: ['EXAMEN', 'SEANCE_NORMALE'],
            total_absences: 0,
            total_justifie: 0,
            total_non_justifie: 0,
            graphique_justification: {
                justifie: 0,
                non_justifie: 0,
            },
        };
    }
    async getAllJustificatifs(authId) {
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
        if (authIdsAutorises.length === 0)
            return [];
        const justificatifs = await this.prisma.justificatif.findMany({
            where: {
                studentAuthId: { in: authIdsAutorises },
                status: 'En Attente',
            },
            orderBy: { createdAt: 'desc' },
        });
        if (justificatifs.length === 0)
            return [];
        const allMatiereIds = [...new Set(justificatifs.flatMap((j) => j.matiereIds))];
        const matieres = await this.prisma.matiere.findMany({
            where: { id: { in: allMatiereIds } },
            select: { id: true, nom_matiere: true },
        });
        const matiereMap = new Map(matieres.map((m) => [m.id, m.nom_matiere]));
        return justificatifs.map((j) => {
            const etudiant = etudiants.find((e) => e.auth_id === j.studentAuthId);
            return {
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
            };
        });
    }
    async getJustificatifs(authId, search) {
        const niveauxVisibles = await this.getNiveauxVisibles(authId);
        const etudiants = await this.prisma.etudiant.findMany({
            where: {
                situation: { in: niveauxVisibles },
                ...(search && {
                    OR: [
                        { nom: { contains: search, mode: 'insensitive' } },
                        { prenom: { contains: search, mode: 'insensitive' } },
                        {
                            AND: [
                                { prenom: { contains: search.split(' ')[0], mode: 'insensitive' } },
                                { nom: { contains: search.split(' ').pop(), mode: 'insensitive' } },
                            ],
                        },
                        {
                            AND: [
                                { nom: { contains: search.split(' ')[0], mode: 'insensitive' } },
                                { prenom: { contains: search.split(' ').pop(), mode: 'insensitive' } },
                            ],
                        },
                    ],
                }),
            },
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
        if (authIdsAutorises.length === 0)
            return [];
        const justificatifs = await this.prisma.justificatif.findMany({
            where: {
                studentAuthId: { in: authIdsAutorises },
                status: 'En Attente',
            },
            orderBy: { createdAt: 'desc' },
        });
        if (justificatifs.length === 0)
            return [];
        const allMatiereIds = [
            ...new Set(justificatifs.flatMap((j) => j.matiereIds)),
        ];
        const matieres = await this.prisma.matiere.findMany({
            where: { id: { in: allMatiereIds } },
            select: { id: true, nom_matiere: true },
        });
        const matiereMap = new Map(matieres.map((m) => [m.id, m.nom_matiere]));
        return justificatifs.map((j) => {
            const etudiant = etudiants.find((e) => e.auth_id === j.studentAuthId);
            return {
                id: j.id,
                nom_etudiant: etudiant
                    ? `${etudiant.nom} ${etudiant.prenom}`
                    : 'Inconnu',
                email: etudiant?.email ?? null,
                niveau: etudiant?.situation ?? null,
                modules: j.matiereIds.map((id) => matiereMap.get(id) ?? `Matière #${id}`),
                date_absence_debut: j.dateAbsenceDebut,
                date_absence_fin: j.dateAbsenceFin,
                date_soumission: j.createdAt,
                type: j.typeJustification,
                status: j.status,
                commentaire: j.commentaire ?? null,
            };
        });
    }
    async getJustificatifDetails(authId, id) {
        const niveauxVisibles = await this.getNiveauxVisibles(authId);
        const j = await this.prisma.justificatif.findUnique({ where: { id } });
        if (!j)
            throw new common_1.NotFoundException('Justificatif introuvable');
        const etudiant = await this.prisma.etudiant.findFirst({
            where: { auth_id: j.studentAuthId },
            select: {
                nom: true,
                prenom: true,
                email: true,
                situation: true,
                maladeCr: true,
            },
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
                nom_complet: etudiant ? `${etudiant.prenom} ${etudiant.nom}` : 'Inconnu',
                email: etudiant?.email ?? null,
                niveau: etudiant?.situation ?? null,
                maladie_chronique: etudiant?.maladeCr ?? false,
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
    async validerJustificatif(id, commentaire, auth_sender) {
        const j = await this.prisma.justificatif.findUnique({ where: { id } });
        if (!j)
            throw new common_1.NotFoundException('Justificatif introuvable');
        const updatedJustificatif = await this.prisma.justificatif.update({
            where: { id },
            data: {
                status: 'Valide',
                ...(commentaire !== undefined && { commentaire }),
            },
        });
        const notificationTitle = `✅ Justificatif Accepté`;
        let notificationContent = `Votre justificatif a été validé par l'administration.`;
        if (commentaire) {
            notificationContent += `\n💬 Commentaire: ${commentaire}`;
        }
        const studentAuthId = j.studentAuthId;
        if (studentAuthId) {
            const token = await this.getFcmToken(studentAuthId);
            if (token) {
                const fcmMessage = {
                    notification: {
                        title: notificationTitle,
                        body: notificationContent
                    },
                    token: token,
                    data: {
                        type: 'JUSTIFICATIF_STATUS',
                        justificatifId: id.toString(),
                        status: 'Valide'
                    },
                };
                try {
                    await firebase_config_1.firebaseAdmin.messaging().send(fcmMessage);
                    console.log(`🚀 Notification de validation envoyée au Device de l'étudiant: ${studentAuthId}`);
                }
                catch (fcmError) {
                    console.error(`❌ Échec d'envoi FCM pour le justificatif ${id}:`, fcmError);
                }
            }
            else {
                console.warn(`⚠️ Aucun token FCM trouvé pour l'étudiant: ${studentAuthId}.`);
            }
            try {
                await this.prisma.notification.create({
                    data: {
                        title: notificationTitle,
                        content: notificationContent,
                        from: 'Service Administration',
                        auth_sender: auth_sender || 'ADMIN_SYSTEM',
                        targetSituation: 'DIRECT_MESSAGE',
                        targetGroup: [],
                        isGlobal: false,
                    },
                });
                console.log(`💾 Notification de validation sauvegardée en DB pour l'étudiant: ${studentAuthId}`);
            }
            catch (dbError) {
                console.error("Erreur lors de la sauvegarde de la notification en DB:", dbError);
            }
        }
        return updatedJustificatif;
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
    async refuserJustificatif(id, commentaire, auth_sender) {
        const j = await this.prisma.justificatif.findUnique({ where: { id } });
        if (!j)
            throw new common_1.NotFoundException('Justificatif introuvable');
        const updatedJustificatif = await this.prisma.justificatif.update({
            where: { id },
            data: {
                status: 'Refuse',
                ...(commentaire !== undefined && { commentaire }),
            },
        });
        const notificationTitle = `❌ Justificatif Refusé`;
        let notificationContent = `Votre justificatif a été refusé par l'administration.`;
        if (commentaire) {
            notificationContent += `\n💬 Motif: ${commentaire}`;
        }
        const studentAuthId = j.studentAuthId;
        if (studentAuthId) {
            const token = await this.getFcmToken(studentAuthId);
            if (token) {
                const fcmMessage = {
                    notification: {
                        title: notificationTitle,
                        body: notificationContent
                    },
                    token: token,
                    data: {
                        type: 'JUSTIFICATIF_STATUS',
                        justificatifId: id.toString(),
                        status: 'Refuse'
                    },
                };
                try {
                    await firebase_config_1.firebaseAdmin.messaging().send(fcmMessage);
                    console.log(`🚀 Notification de refus envoyée avec succès à l'étudiant: ${studentAuthId}`);
                }
                catch (fcmError) {
                    console.error(`❌ Échec d'envoi FCM (Refus) pour le justificatif ${id}:`, fcmError);
                }
            }
            else {
                console.warn(`⚠️ Aucun token FCM trouvé pour l'étudiant: ${studentAuthId}.`);
            }
            try {
                await this.prisma.notification.create({
                    data: {
                        title: notificationTitle,
                        content: notificationContent,
                        from: 'Service Administration',
                        auth_sender: auth_sender || 'ADMIN_SYSTEM_GENERATED',
                        targetSituation: 'DIRECT_MESSAGE',
                        targetGroup: [],
                        isGlobal: false,
                    },
                });
                console.log(`💾 Notification de refus sauvegardée en DB pour l'étudiant: ${studentAuthId}`);
            }
            catch (dbError) {
                console.error("Erreur lors de la sauvegarde de la notification en DB:", dbError);
            }
        }
        return updatedJustificatif;
    }
    async getScolariteAgent(authId) {
        const agent = await this.prisma.serviceScolarite.findUnique({
            where: { auth_id: authId },
        });
        if (!agent) {
            throw new common_1.NotFoundException('Agent scolarité introuvable.');
        }
        if (!agent.niveaux_autorises || agent.niveaux_autorises.length === 0) {
            throw new common_1.ForbiddenException("Aucun niveau autorisé pour cet agent scolarité.");
        }
        return agent;
    }
    async getNiveauxAutorises(authId) {
        const agent = await this.getScolariteAgent(authId);
        return agent.niveaux_autorises;
    }
    async getAllPlanning(authId) {
        const agent = await this.getScolariteAgent(authId);
        const niveauxAutorises = agent.niveaux_autorises;
        const result = {};
        const tousLesProfesseurs = await this.prisma.professeur.findMany({
            select: {
                auth_id: true,
                nom: true,
                prenom: true,
            },
        });
        const profMap = new Map(tousLesProfesseurs
            .filter((p) => p.auth_id)
            .map((p) => [p.auth_id, { nom: p.nom, prenom: p.prenom }]));
        const resolveProfs = (authIds) => authIds.map((id) => {
            const prof = profMap.get(id);
            return prof ? `${prof.nom} ${prof.prenom}` : id;
        });
        for (const niveau of niveauxAutorises) {
            const emplois = await this.prisma.emploi_du_temps.findMany({
                where: { situation: niveau },
                select: {
                    jour: true,
                    heureDebut: true,
                    heureFin: true,
                    typeSeance: true,
                    salle: true,
                    situation: true,
                    specialite: true,
                    groupe: true,
                    matiere: { select: { nom_matiere: true, coefficient: true } },
                    professeur: { select: { nom: true, prenom: true } },
                },
                orderBy: [{ jour: 'asc' }, { heureDebut: 'asc' }],
            });
            const examens = await this.prisma.examen.findMany({
                where: { situation: niveau },
                select: {
                    date: true,
                    heureDebut: true,
                    heureFin: true,
                    salle: true,
                    type: true,
                    situation: true,
                    specialite: true,
                    responsables: true,
                    surveillances: true,
                    matiere: { select: { id: true, nom_matiere: true, coefficient: true } },
                },
                orderBy: [{ date: 'asc' }, { heureDebut: 'asc' }],
            });
            const examensResolus = examens.map((examen) => ({
                ...examen,
                responsables: resolveProfs(examen.responsables),
                surveillances: resolveProfs(examen.surveillances),
            }));
            result[niveau] = {
                emploi_du_temps: this.groupEmploiBySpecAndDay(emplois),
                examens: this.groupExamenBySpec(examensResolus),
            };
        }
        return {
            agent: {
                nom: agent.nom,
                prenom: agent.prenom,
                niveaux_autorises: niveauxAutorises,
                cycle_responsable: agent.cycle_responsable,
            },
            planning: result,
        };
    }
    async getExamens(authId) {
        const agent = await this.getScolariteAgent(authId);
        const niveauxAutorises = agent.niveaux_autorises;
        const result = {};
        const tousLesProfesseurs = await this.prisma.professeur.findMany({
            select: { auth_id: true, nom: true, prenom: true },
        });
        const profMap = new Map(tousLesProfesseurs
            .filter((p) => p.auth_id)
            .map((p) => [p.auth_id, { nom: p.nom, prenom: p.prenom }]));
        const resolveProfs = (authIds) => authIds.map((id) => {
            const prof = profMap.get(id);
            return prof ? `${prof.nom} ${prof.prenom}` : id;
        });
        for (const niveau of niveauxAutorises) {
            const examens = await this.prisma.examen.findMany({
                where: { situation: niveau },
                select: {
                    id: true,
                    date: true,
                    heureDebut: true,
                    heureFin: true,
                    salle: true,
                    type: true,
                    situation: true,
                    specialite: true,
                    responsables: true,
                    surveillances: true,
                    matiere: { select: { id: true, nom_matiere: true, coefficient: true } },
                },
                orderBy: [{ date: 'asc' }, { heureDebut: 'asc' }],
            });
            const examensResolus = examens.map((examen) => ({
                ...examen,
                responsables: resolveProfs(examen.responsables),
                surveillances: resolveProfs(examen.surveillances),
            }));
            result[niveau] = this.groupExamenBySpec(examensResolus);
        }
        return {
            agent: {
                nom: agent.nom,
                prenom: agent.prenom,
                niveaux_autorises: niveauxAutorises,
                cycle_responsable: agent.cycle_responsable,
            },
            examens: result,
        };
    }
    async getEmploiDuTemps(authId, filters) {
        const agent = await this.getScolariteAgent(authId);
        const niveauxAutorises = agent.niveaux_autorises;
        if (filters?.niveau && !niveauxAutorises.includes(filters.niveau)) {
            throw new common_1.ForbiddenException(`Vous n'êtes pas autorisé à accéder au niveau ${filters.niveau}.`);
        }
        const niveauxCibles = filters?.niveau
            ? [filters.niveau.trim()]
            : niveauxAutorises;
        const specialite = filters?.specialite?.trim();
        const result = {};
        for (const niveau of niveauxCibles) {
            const where = {
                situation: niveau,
            };
            if (specialite) {
                where.specialite = {
                    equals: specialite,
                    mode: 'insensitive',
                };
            }
            const emplois = await this.prisma.emploi_du_temps.findMany({
                where,
                select: {
                    jour: true,
                    heureDebut: true,
                    heureFin: true,
                    typeSeance: true,
                    salle: true,
                    situation: true,
                    specialite: true,
                    groupe: true,
                    section: true,
                    matiere: {
                        select: { nom_matiere: true },
                    },
                    professeur: {
                        select: { nom: true, prenom: true },
                    },
                },
                orderBy: [{ jour: 'asc' }, { heureDebut: 'asc' }],
            });
            result[niveau] = this.groupEmploiBySpecAndDay(emplois);
        }
        return {
            agent: {
                nom: agent.nom,
                prenom: agent.prenom,
                niveaux_autorises: niveauxAutorises,
                cycle_responsable: agent.cycle_responsable,
            },
            filters_applied: {
                niveau: filters?.niveau ?? 'tous',
                specialite: specialite ?? 'toutes',
            },
            emploi_du_temps: result,
        };
    }
    groupEmploiBySpecAndDay(emplois) {
        const grouped = {};
        for (const emploi of emplois) {
            const spec = emploi.specialite ?? 'COMMUN';
            const jour = emploi.jour;
            if (!grouped[spec])
                grouped[spec] = {};
            if (!grouped[spec][jour])
                grouped[spec][jour] = [];
            grouped[spec][jour].push(emploi);
        }
        return grouped;
    }
    groupExamenBySpec(examens) {
        const grouped = {};
        for (const examen of examens) {
            const spec = examen.specialite ?? 'COMMUN';
            if (!grouped[spec])
                grouped[spec] = [];
            grouped[spec].push(examen);
        }
        return grouped;
    }
    async getSpecialitesDisponibles(authId) {
        const agent = await this.getScolariteAgent(authId);
        const niveaux = agent.niveaux_autorises;
        const result = {};
        for (const niveau of niveaux) {
            const emplois = await this.prisma.emploi_du_temps.findMany({
                where: { situation: niveau, NOT: { specialite: null } },
                select: { specialite: true },
                distinct: ['specialite'],
            });
            result[niveau] = emplois
                .map((e) => e.specialite)
                .filter(Boolean);
        }
        return result;
    }
    niveauUtiliseSpecialite(situation) {
        return NIVEAUX_AVEC_SPECIALITE.includes(situation.toUpperCase());
    }
    async getFiltresExamen(authId) {
        const niveaux = await this.getNiveauxVisibles(authId);
        const examens = await this.prisma.examen.findMany({
            where: { situation: { in: niveaux } },
            include: { matiere: true },
            orderBy: { date: 'asc' },
        });
        const salles = [...new Set(examens.map((e) => e.salle))];
        const dates = [
            ...new Set(examens.map((e) => e.date.toISOString().split('T')[0])),
        ];
        const matieresByNiveau = {};
        for (const niv of niveaux) {
            const mats = examens
                .filter((e) => e.situation === niv)
                .map((e) => ({ id: e.matiereId, nom: e.matiere.nom_matiere }));
            matieresByNiveau[niv] = [
                ...new Map(mats.map((m) => [m.id, m])).values(),
            ];
        }
        const specialitesByNiveau = {};
        for (const niv of niveaux) {
            if (!this.niveauUtiliseSpecialite(niv)) {
                specialitesByNiveau[niv] = [];
                continue;
            }
            const specsExamen = [
                ...new Set(examens
                    .filter((e) => e.situation === niv && e.specialite)
                    .map((e) => e.specialite)),
            ];
            const specsEtudiants = await this.prisma.etudiant
                .findMany({
                where: { situation: niv, specialite: { not: null } },
                select: { specialite: true },
                distinct: ['specialite'],
            })
                .then((r) => r.map((x) => x.specialite));
            specialitesByNiveau[niv] = [
                ...new Set([...specsExamen, ...specsEtudiants]),
            ].sort();
        }
        return {
            niveaux,
            matieresByNiveau,
            specialitesByNiveau,
            salles,
            dates,
        };
    }
    async getSpecialitesBySituation(situation) {
        if (!this.niveauUtiliseSpecialite(situation)) {
            return { situation, utiliseSpecialite: false, specialites: [] };
        }
        const specs = await this.prisma.etudiant.findMany({
            where: {
                situation,
                specialite: { not: null },
            },
            select: { specialite: true },
            distinct: ['specialite'],
        });
        return {
            situation,
            utiliseSpecialite: true,
            specialites: specs.map((s) => s.specialite).filter(Boolean),
        };
    }
    async getEtudiantsPourExamen(authId, situation, matiereId, salle, dateStr, specialite, search) {
        const niveaux = await this.getNiveauxVisibles(authId);
        if (!niveaux.includes(situation)) {
            throw new common_1.ForbiddenException(`Vous n'avez pas accès au niveau ${situation}`);
        }
        const aujourdHui = new Date().toISOString().substring(0, 10);
        if (dateStr !== aujourdHui) {
            throw new common_1.BadRequestException(`Cet examen est prévu le ${dateStr}, pas aujourd'hui (${aujourdHui})`);
        }
        const avecSpec = this.niveauUtiliseSpecialite(situation);
        if (avecSpec && !specialite) {
            throw new common_1.BadRequestException(`Le niveau ${situation} nécessite une spécialité`);
        }
        let examens;
        if (avecSpec && specialite) {
            examens = await this.prisma.$queryRaw `
      SELECT e.id, e."heureDebut", e."heureFin",e.date, e.salle, m.nom_matiere,
             e.responsables, e.specialite
      FROM examen e
      JOIN matiere m ON m.id = e."matiere_id"
      WHERE e."matiere_id" = ${matiereId}
        AND e.salle        = ${salle}
        AND e.situation    = ${situation}
        AND e.specialite   = ${specialite}
      LIMIT 1
    `;
        }
        else {
            examens = await this.prisma.$queryRaw `
      SELECT e.id, e."heureDebut", e."heureFin",e.date, e.salle, m.nom_matiere,
             e.responsables, e.specialite
      FROM examen e
      JOIN matiere m ON m.id = e."matiere_id"
      WHERE e."matiere_id" = ${matiereId}
        AND e.salle        = ${salle}
        AND e.situation    = ${situation}
      LIMIT 1
    `;
        }
        if (!examens.length) {
            throw new common_1.NotFoundException('Aucun examen trouvé avec ces critères');
        }
        const examen = examens[0];
        const dateExamenDB = typeof examen.date === 'string'
            ? examen.date.substring(0, 10)
            : new Date(examen.date).toISOString().substring(0, 10);
        if (dateExamenDB !== aujourdHui) {
            throw new common_1.BadRequestException(`La date de l'examen en base (${dateExamenDB}) ne correspond pas à aujourd'hui (${aujourdHui})`);
        }
        const toHHMM = (d) => {
            const str = typeof d === 'string' ? d : d.toISOString();
            return str.substring(11, 16);
        };
        const heureDebutStr = toHHMM(examen.heureDebut);
        const heureFinStr = toHHMM(examen.heureFin);
        const checkDejaValide = (absenceExistante) => {
            if (absenceExistante) {
                throw new common_1.HttpException({
                    statusCode: 409,
                    message: 'Cette feuille de présence a déjà été validée.',
                    dejaValide: true,
                }, common_1.HttpStatus.CONFLICT);
            }
        };
        const salleExamen = await this.prisma.salleExamen.findFirst({
            where: {
                salleName: salle,
                situation,
                ...(avecSpec && specialite ? { specialite } : {}),
            },
        });
        const studentAuthIds = salleExamen?.studentAuthIds ??
            (avecSpec && specialite
                ? (await this.prisma.salleExamen.findFirst({
                    where: { salleName: salle, situation },
                }))?.studentAuthIds ?? []
                : []);
        if (studentAuthIds.length === 0) {
            throw new common_1.NotFoundException(`Aucun étudiant affecté à la salle ${salle} pour ${situation}`);
        }
        const buildResponse = (etudiants, extra) => {
            const liste = etudiants.map((e, i) => ({
                num: i + 1,
                auth_id: e.auth_id,
                nom: e.nom,
                prenom: e.prenom,
                matricule: e.matricule,
                specialite: e.specialite,
                statut: 'ABSENT',
            }));
            return {
                entete: `${situation}-${salle}-${examen.nom_matiere}`,
                examen: {
                    id: examen.id,
                    matiere: examen.nom_matiere,
                    salle: examen.salle,
                    date: dateStr,
                    heureDebut: heureDebutStr,
                    heureFin: heureFinStr,
                },
                dejaValide: false,
                stats: {
                    totalInscrits: liste.length,
                    totalAbsents: 0,
                },
                etudiants: liste,
                ...(extra?.message ? { message: extra.message } : {}),
            };
        };
        const absenceExistante = await this.prisma.absence.findFirst({
            where: {
                matiereId,
                situation,
                dateAbsence: {
                    gte: new Date(`${dateStr}T00:00:00.000Z`),
                    lte: new Date(`${dateStr}T23:59:59.999Z`),
                },
                typeSeance: 'EMD',
                heureDebut: heureDebutStr,
                groupe: 0,
            },
        });
        checkDejaValide(absenceExistante);
        if (search?.trim()) {
            const terms = search.trim().split(/\s+/);
            let searchWhere = {};
            if (terms.length >= 2) {
                searchWhere = {
                    OR: [
                        {
                            nom: { contains: terms[0], mode: 'insensitive' },
                            prenom: { contains: terms[1], mode: 'insensitive' },
                        },
                        {
                            nom: { contains: terms[1], mode: 'insensitive' },
                            prenom: { contains: terms[0], mode: 'insensitive' },
                        },
                    ],
                };
            }
            else {
                searchWhere = {
                    OR: [
                        { nom: { contains: terms[0], mode: 'insensitive' } },
                        { prenom: { contains: terms[0], mode: 'insensitive' } },
                    ],
                };
            }
            const etudiants = await this.prisma.etudiant.findMany({
                where: {
                    auth_id: { in: studentAuthIds },
                    ...searchWhere,
                },
                select: {
                    auth_id: true,
                    nom: true,
                    prenom: true,
                    matricule: true,
                    groupe: true,
                    specialite: true,
                },
                orderBy: [{ nom: 'asc' }, { prenom: 'asc' }],
            });
            if (etudiants.length === 0) {
                return buildResponse([], { message: `Aucun étudiant trouvé pour "${search}"` });
            }
            return buildResponse(etudiants);
        }
        const etudiants = await this.prisma.etudiant.findMany({
            where: { auth_id: { in: studentAuthIds } },
            select: {
                auth_id: true,
                nom: true,
                prenom: true,
                matricule: true,
                groupe: true,
                specialite: true,
            },
            orderBy: [{ nom: 'asc' }, { prenom: 'asc' }],
        });
        return buildResponse(etudiants);
    }
    async validerAbsencesExamen(authId, dto) {
        const { situation, examenId } = dto;
        const absences = dto.absences.filter((id) => id && id.trim() !== '');
        const presences = dto.presences.filter((id) => id && id.trim() !== '');
        const niveaux = await this.getNiveauxVisibles(authId);
        if (!niveaux.includes(situation)) {
            throw new common_1.ForbiddenException(`Vous n'avez pas accès au niveau ${situation}`);
        }
        const examens = await this.prisma.$queryRaw `
    SELECT 
      e.id,
      e."matiere_id" AS "matiereId",
      e.date::text AS date,
      e."heureDebut",
      e.situation,
      e.specialite,
      e.salle,
      e.responsables
    FROM examen e
    WHERE e.id = ${examenId}
    LIMIT 1
  `;
        if (!examens.length)
            throw new common_1.NotFoundException('Examen introuvable');
        const examen = examens[0];
        const toHHMM = (d) => {
            const str = typeof d === 'string' ? d : d.toISOString();
            return str.substring(11, 16);
        };
        const heureDebutStr = toHHMM(examen.heureDebut);
        const dateStr = examen.date;
        const profAuthId = examen.responsables && examen.responsables.length > 0
            ? examen.responsables[0]
            : authId;
        const existing = await this.prisma.absence.findFirst({
            where: {
                matiereId: examen.matiereId,
                situation,
                dateAbsence: {
                    gte: new Date(`${dateStr}T00:00:00.000Z`),
                    lte: new Date(`${dateStr}T23:59:59.999Z`),
                },
                typeSeance: 'EMD',
                heureDebut: heureDebutStr,
                groupe: 0,
            },
        });
        if (existing) {
            await this.prisma.absence.update({
                where: { id: existing.id },
                data: { absences, presences },
            });
            return { message: 'Absences mises à jour avec succès', id: existing.id };
        }
        const created = await this.prisma.absence.create({
            data: {
                matiereId: examen.matiereId,
                situation,
                groupe: 0,
                dateAbsence: new Date(`${dateStr}T12:00:00.000Z`),
                heureDebut: heureDebutStr,
                typeSeance: 'EMD',
                absences,
                presences,
                profAuthId,
                specialite: examen.specialite ?? null,
            },
        });
        return { message: 'Absences enregistrées avec succès', id: created.id };
    }
    async getHistoriqueAbsencesExamen(authId, searchSalle) {
        const niveaux = await this.getNiveauxVisibles(authId);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const absences = await this.prisma.absence.findMany({
            where: {
                situation: { in: niveaux },
                groupe: 0,
                typeSeance: 'EMD',
                dateAbsence: {
                    gte: today,
                    lt: tomorrow,
                },
            },
            include: {
                matiere: { select: { nom_matiere: true } },
            },
            orderBy: { dateAbsence: 'desc' },
        });
        const rows = await Promise.all(absences.map(async (abs) => {
            const absDate = abs.dateAbsence.toISOString().split('T')[0];
            const examens = await this.prisma.$queryRaw `
          SELECT e.id, e.salle
          FROM examen e
          WHERE e."matiere_id" = ${abs.matiereId}
          AND e.situation    = ${abs.situation}
          AND e.date::text   = ${absDate}
          AND e."heureDebut" = ${abs.heureDebut}::time
            ${abs.specialite
                ? client_1.Prisma.sql `AND e.specialite = ${abs.specialite}`
                : client_1.Prisma.empty}
            LIMIT 1
          `;
            const heureDebutFormatted = abs.heureDebut?.substring(0, 5) ?? '00:00';
            return {
                absenceId: abs.id,
                examenId: examens[0]?.id ?? null,
                salle: examens[0]?.salle ?? null,
                niveau: abs.situation,
                module: abs.matiere.nom_matiere,
                specialite: abs.specialite,
                typeSeance: abs.typeSeance,
                date: absDate,
                heureDebut: heureDebutFormatted,
                effectif: abs.absences.length + abs.presences.length,
                nbAbsents: abs.absences.length,
            };
        }));
        const filtered = searchSalle?.trim()
            ? rows.filter((r) => r.salle?.toLowerCase().includes(searchSalle.trim().toLowerCase()))
            : rows;
        return {
            totalLignes: filtered.length,
            totalInscrits: filtered.reduce((s, r) => s + r.effectif, 0),
            totalAbsents: filtered.reduce((s, r) => s + r.nbAbsents, 0),
            absences: filtered,
        };
    }
    async rechercherAbsencesExamenParEtudiant(authId, searchEtud, dateStr) {
        const niveaux = await this.getNiveauxVisibles(authId);
        const today = dateStr ?? new Date().toISOString().split('T')[0];
        const terms = searchEtud.trim().split(/\s+/);
        let whereEtudiant;
        if (terms.length >= 2) {
            whereEtudiant = {
                situation: { in: niveaux },
                OR: [
                    {
                        nom: { contains: terms[0], mode: 'insensitive' },
                        prenom: { contains: terms[1], mode: 'insensitive' },
                    },
                    {
                        nom: { contains: terms[1], mode: 'insensitive' },
                        prenom: { contains: terms[0], mode: 'insensitive' },
                    },
                ],
            };
        }
        else {
            whereEtudiant = {
                situation: { in: niveaux },
                OR: [
                    { nom: { contains: terms[0], mode: 'insensitive' } },
                    { prenom: { contains: terms[0], mode: 'insensitive' } },
                ],
            };
        }
        const etudiants = await this.prisma.etudiant.findMany({
            where: whereEtudiant,
            select: {
                auth_id: true,
                nom: true,
                prenom: true,
                matricule: true,
                situation: true,
                specialite: true,
            },
        });
        if (!etudiants.length)
            return { date: today, etudiants: [] };
        const result = await Promise.all(etudiants.map(async (etud) => {
            const absences = await this.prisma.absence.findMany({
                where: {
                    situation: etud.situation,
                    typeSeance: 'EMD',
                    groupe: 0,
                    dateAbsence: {
                        gte: new Date(`${today}T00:00:00.000Z`),
                        lte: new Date(`${today}T23:59:59.999Z`),
                    },
                    absences: { has: etud.auth_id ?? '' },
                },
                include: {
                    matiere: { select: { nom_matiere: true } },
                },
            });
            const seances = await Promise.all(absences.map(async (abs) => {
                const examens = await this.prisma.$queryRaw `
            SELECT e.salle
            FROM examen e
            WHERE e."matiere_id" = ${abs.matiereId}
              AND e.situation    = ${abs.situation}
              AND e.date::text   = ${today}
              ${abs.specialite
                    ? client_1.Prisma.sql `AND e.specialite = ${abs.specialite}`
                    : client_1.Prisma.empty}
            LIMIT 1
          `;
                return {
                    absenceId: abs.id,
                    module: abs.matiere.nom_matiere,
                    salle: examens[0]?.salle ?? '—',
                    heureDebut: abs.heureDebut,
                };
            }));
            return {
                auth_id: etud.auth_id,
                nom: etud.nom,
                prenom: etud.prenom,
                matricule: etud.matricule,
                niveau: etud.situation,
                specialite: etud.specialite,
                nbAbsences: seances.length,
                seances,
            };
        }));
        return { date: today, etudiants: result };
    }
    async getEtudiantsPourModification(authId, absenceId, search) {
        const niveaux = await this.getNiveauxVisibles(authId);
        const abs = await this.prisma.absence.findUnique({
            where: { id: absenceId },
            include: { matiere: { select: { nom_matiere: true } } },
        });
        if (!abs)
            throw new common_1.NotFoundException('Absence introuvable');
        if (!niveaux.includes(abs.situation)) {
            throw new common_1.ForbiddenException(`Accès refusé au niveau ${abs.situation}`);
        }
        if (abs.typeSeance !== 'EMD') {
            throw new common_1.BadRequestException(`Cette fonction est réservée aux examens (EMD). TypeSeance reçu : ${abs.typeSeance}`);
        }
        const absDate = abs.dateAbsence.toISOString().split('T')[0];
        const absDateObj = new Date(absDate);
        const isEMD = abs.typeSeance === 'EMD';
        const examen = await this.prisma.examen.findFirst({
            where: {
                matiereId: abs.matiereId,
                situation: abs.situation,
                date: absDateObj,
                ...(abs.specialite ? { specialite: abs.specialite } : {}),
            },
        });
        const salle = examen?.salle ?? '—';
        let studentAuthIds = [];
        if (isEMD && examen) {
            const salleExamen = await this.prisma.salleExamen.findFirst({
                where: {
                    salleName: salle,
                    situation: abs.situation,
                    ...(abs.specialite ? { specialite: abs.specialite } : {}),
                },
            });
            studentAuthIds = salleExamen?.studentAuthIds ?? [];
            if (studentAuthIds.length === 0 && abs.specialite) {
                const fallback = await this.prisma.salleExamen.findFirst({
                    where: {
                        salleName: salle,
                        situation: abs.situation,
                    },
                });
                studentAuthIds = fallback?.studentAuthIds ?? [];
            }
            if (studentAuthIds.length === 0) {
                throw new common_1.NotFoundException(`Aucune affectation de salle trouvée pour "${salle}" ` +
                    `(${abs.situation}${abs.specialite ? ' / ' + abs.specialite : ''}).` +
                    ` Veuillez d'abord affecter les étudiants à cette salle.`);
            }
        }
        const baseWhere = isEMD && studentAuthIds.length > 0
            ? { auth_id: { in: studentAuthIds } }
            : {
                situation: abs.situation,
                ...(abs.specialite ? { specialite: abs.specialite } : {}),
            };
        const terms = search?.trim().split(/\s+/) ?? [];
        let searchWhere = {};
        if (terms.length >= 2) {
            searchWhere = {
                OR: [
                    {
                        nom: { contains: terms[0], mode: 'insensitive' },
                        prenom: { contains: terms[1], mode: 'insensitive' },
                    },
                    {
                        nom: { contains: terms[1], mode: 'insensitive' },
                        prenom: { contains: terms[0], mode: 'insensitive' },
                    },
                ],
            };
        }
        else if (terms.length === 1) {
            searchWhere = {
                OR: [
                    { nom: { contains: terms[0], mode: 'insensitive' } },
                    { prenom: { contains: terms[0], mode: 'insensitive' } },
                ],
            };
        }
        const whereClause = search?.trim()
            ? { AND: [baseWhere, searchWhere] }
            : baseWhere;
        const etudiants = await this.prisma.etudiant.findMany({
            where: whereClause,
            select: {
                auth_id: true,
                nom: true,
                prenom: true,
                matricule: true,
                specialite: true,
            },
            orderBy: [{ nom: 'asc' }, { prenom: 'asc' }],
        });
        const liste = etudiants.map((e, index) => ({
            num: index + 1,
            auth_id: e.auth_id,
            nom: e.nom,
            prenom: e.prenom,
            matricule: e.matricule,
            specialite: e.specialite,
            statut: abs.absences.includes(e.auth_id ?? '') ? 'ABSENT' : 'PRESENT',
        }));
        const base = {
            entete: `${abs.situation}-${salle}-${abs.matiere.nom_matiere}`,
            absenceId: abs.id,
            examenId: examen?.id ?? null,
            salle,
            niveau: abs.situation,
            module: abs.matiere.nom_matiere,
            specialite: abs.specialite,
            date: absDate,
            heureDebut: abs.heureDebut,
            typeSeance: abs.typeSeance,
            stats: {
                totalInscrits: liste.length,
                totalAbsents: liste.filter((e) => e.statut === 'ABSENT').length,
            },
            etudiants: liste,
        };
        if (search?.trim() && liste.length === 0) {
            return { ...base, message: `Aucun étudiant trouvé pour "${search}"` };
        }
        return base;
    }
    async modifierAbsencesExamen(authId, absenceId, dto) {
        const absences = dto.absences.filter((id) => id && id.trim() !== '');
        const presences = dto.presences.filter((id) => id && id.trim() !== '');
        const niveaux = await this.getNiveauxVisibles(authId);
        const existing = await this.prisma.absence.findUnique({
            where: { id: absenceId },
        });
        if (!existing)
            throw new common_1.NotFoundException('Absence introuvable');
        if (!niveaux.includes(existing.situation)) {
            throw new common_1.ForbiddenException(`Accès refusé au niveau ${existing.situation}`);
        }
        if (existing.typeSeance !== 'EMD') {
            throw new common_1.BadRequestException('Cette absence n\'est pas de type EXAMEN');
        }
        const updated = await this.prisma.absence.update({
            where: { id: absenceId },
            data: { absences, presences },
        });
        return {
            message: 'Absence modifiée avec succès',
            id: updated.id,
            nbAbsents: absences.length,
        };
    }
    async getHistoriqueMessages(authId, search) {
        const scolarite = await this.prisma.serviceScolarite.findFirst({
            where: { auth_id: authId },
            select: { id: true, nom: true, prenom: true },
        });
        if (!scolarite)
            throw new common_1.NotFoundException('Compte scolarité introuvable');
        const contacts = await this.prisma.$queryRaw `
    SELECT id, sujet, description, "senderName", auth_id,
           COALESCE(role, 'admin')     AS role,
           
           COALESCE(statut, 'non_lu') AS statut,
           "user",
           "createdAt"
    FROM contact_admin
    WHERE "user" = 'admin'
    ORDER BY
      CASE WHEN COALESCE(statut, 'non_lu') = 'non_lu' THEN 0 ELSE 1 END,
      "createdAt" DESC
  `;
        const admins = await this.prisma.admin.findMany({
            select: { auth_id: true, nom: true, prenom: true },
        });
        const adminMap = new Map(admins
            .filter((a) => a.auth_id)
            .map((a) => [a.auth_id, { nom: a.nom, prenom: a.prenom }]));
        let result = contacts.map((c) => {
            const admin = adminMap.get(c.auth_id);
            return {
                id: c.id,
                nom: admin?.nom ?? c.senderName.split(' ')[0] ?? '',
                prenom: admin?.prenom ?? c.senderName.split(' ')[1] ?? '',
                sujet: c.sujet,
                description: c.description,
                statut: c.statut,
                user: c.user,
                createdAt: c.createdAt,
            };
        });
        if (search?.trim()) {
            const terms = search.trim().toLowerCase().split(/\s+/);
            result = result.filter((r) => {
                const fullName = `${r.nom} ${r.prenom}`.toLowerCase();
                return terms.every((t) => fullName.includes(t));
            });
        }
        const nbNonLus = result.filter((r) => r.statut === 'non_lu').length;
        return {
            total: result.length,
            nbNonLus,
            messages: result,
        };
    }
    async getHistoriqueMessagesAdmin(authId, search) {
        const scolarite = await this.prisma.serviceScolarite.findFirst({
            where: { auth_id: authId },
            select: { id: true, nom: true, prenom: true },
        });
        if (!scolarite)
            throw new common_1.NotFoundException('Compte scolarité introuvable');
        const contacts = await this.prisma.$queryRaw `
    SELECT id, sujet, description, "senderName", auth_id,
           COALESCE(role, 'admin')     AS role,
           
           COALESCE(statut, 'non_lu') AS statut,
           "user",
           "createdAt"
    FROM contact_admin
    WHERE "user" = 'admin'          -- ✅ messages envoyés par admin
    ORDER BY 
      CASE WHEN COALESCE(statut, 'non_lu') = 'non_lu' THEN 0 ELSE 1 END,
      "createdAt" DESC
  `;
        const admins = await this.prisma.admin.findMany({
            select: { auth_id: true, nom: true, prenom: true },
        });
        const adminMap = new Map(admins
            .filter((a) => a.auth_id)
            .map((a) => [a.auth_id, { nom: a.nom, prenom: a.prenom }]));
        let result = contacts.map((c) => {
            const admin = adminMap.get(c.auth_id);
            return {
                id: c.id,
                nom: admin?.nom ?? c.senderName.split(' ')[0] ?? '',
                prenom: admin?.prenom ?? c.senderName.split(' ')[1] ?? '',
                sujet: c.sujet,
                apercu: c.description.length > 60
                    ? c.description.substring(0, 60) + '.......'
                    : c.description,
                statut: c.statut,
                user: c.user,
                createdAt: c.createdAt,
            };
        });
        if (search?.trim()) {
            const terms = search.trim().toLowerCase().split(/\s+/);
            result = result.filter((r) => {
                const fullName = `${r.nom} ${r.prenom}`.toLowerCase();
                return terms.every((t) => fullName.includes(t));
            });
        }
        const nbNonLus = result.filter((r) => r.statut === 'non_lu').length;
        return {
            total: result.length,
            nbNonLus,
            messages: result,
        };
    }
    async getDetailMessageAdmin(authId, contactId) {
        const scolarite = await this.prisma.serviceScolarite.findFirst({
            where: { auth_id: authId },
            select: { id: true },
        });
        if (!scolarite)
            throw new common_1.NotFoundException('Compte scolarité introuvable');
        const contacts = await this.prisma.$queryRaw `
    SELECT id, sujet, description, "senderName", auth_id,
           COALESCE(role, 'admin')     AS role,
           
           COALESCE(statut, 'non_lu') AS statut,
           "user",
           "createdAt"
    FROM contact_admin
    WHERE id     = ${contactId}
      AND "user" = 'admin'
    LIMIT 1
  `;
        if (!contacts.length)
            throw new common_1.NotFoundException('Message introuvable');
        const contact = contacts[0];
        if (contact.statut === 'non_lu') {
            await this.prisma.contact_admin.update({
                where: { id: Number(contactId) },
                data: { statut: 'LU' },
            });
        }
        const admin = await this.prisma.admin.findFirst({
            where: { auth_id: contact.auth_id },
            select: { nom: true, prenom: true },
        });
        return {
            id: contact.id,
            nom: admin?.nom ?? contact.senderName,
            prenom: admin?.prenom ?? '',
            sujet: contact.sujet,
            description: contact.description,
            statut: 'LU',
            user: contact.user,
            createdAt: contact.createdAt,
        };
    }
};
exports.ScolariteFunctionService = ScolariteFunctionService;
exports.ScolariteFunctionService = ScolariteFunctionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, supabase_service_1.SupabaseService])
], ScolariteFunctionService);
//# sourceMappingURL=scolarite-function.service.js.map