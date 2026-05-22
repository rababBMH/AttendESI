import { ModifierAbsenceExamenDto } from './dto/create-scolarite-function.dto';
import { CreateAbsenceExamenDto, FilterEmploiDto } from './dto/update-scolarite-function.dto';
import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { UploadedFileInfo } from '../common/interfaces/uploaded-file.interface';
import { SupabaseClient } from '@supabase/supabase-js';
export declare class ScolariteFunctionService {
    private prisma;
    private supabase;
    supabasec: SupabaseClient;
    constructor(prisma: PrismaService, supabase: SupabaseService);
    private getNiveauxVisibles;
    private getMatiereIds;
    private scaleVariation;
    private calcVariation;
    private countAbsences;
    getAbsencesDashboard(authId: string): Promise<{
        utilisateur: {
            nom: string;
            prenom: string;
        };
        cycle_responsable: string;
        niveaux_autorises: string[];
        niveaux_superieur: string[];
        niveaux_preparatoire: string[];
        total_etudiants: number;
        absences_aujourdhui: number;
        variation_hier: string;
        taux_absence_global: string;
        variation_mois: string;
        justificatifs_en_attente: number;
        cycle_superieur: {
            niveaux: string[];
            nb_etudiants: number;
            total_absences: number;
            absences_aujourdhui: number;
            taux_absence: string;
            justificatifs_valides: number;
            justificatifs_en_attente: number;
            detail_par_niveau: any[];
        };
        cycle_preparatoire: {
            niveaux: string[];
            nb_etudiants: number;
            total_absences: number;
            absences_aujourdhui: number;
            taux_absence: string;
            justificatifs_valides: number;
            justificatifs_en_attente: number;
            detail_par_niveau: any[];
        };
    }>;
    getGraphiqueAbsences(authId: string, niveau?: string): Promise<{
        niveau_filtre: string;
        niveaux_disponibles: string[];
        total_absences: number;
        graphique_absences: {
            matiere: string;
            count: number;
            pourcentage: string;
        }[];
    }>;
    getScolariteProfile(authId: string): Promise<{
        nom_complet: string;
        email: string;
        role: string;
        etablissement: string;
        statut: string;
        niveaux_autorises: string[];
        cycle_responsable: string;
    }>;
    uploadTempFiles(files: Express.Multer.File[]): Promise<UploadedFileInfo[]>;
    listTempFiles(): Promise<UploadedFileInfo[]>;
    deleteTempFile(filename: string): Promise<{
        message: string;
    }>;
    clearTempFolder(): Promise<void>;
    sendContact(files: Express.Multer.File[], sujet: string, description: string, authId: string): Promise<any>;
    private getSenderInfo;
    getGraphiqueJustification(authId: string, typeSeance?: string): Promise<{
        type_seance_filtre: string;
        types_disponibles: string[];
        total_absences: number;
        total_justifie: number;
        total_non_justifie: number;
        graphique_justification: {
            justifie: number;
            non_justifie: number;
        };
    }>;
    private emptyGraphique;
    getAllJustificatifs(authId: string): Promise<{
        id: number;
        nom_etudiant: string;
        email: string;
        niveau: string;
        modules: string[];
        date_absence_debut: Date;
        date_absence_fin: Date;
        date_soumission: Date;
        type: string;
        status: string;
        commentaire: string;
    }[]>;
    getJustificatifs(authId: string, search?: string): Promise<{
        id: number;
        nom_etudiant: string;
        email: string;
        niveau: string;
        modules: string[];
        date_absence_debut: Date;
        date_absence_fin: Date;
        date_soumission: Date;
        type: string;
        status: string;
        commentaire: string;
    }[]>;
    getJustificatifDetails(authId: string, id: number): Promise<{
        id: number;
        etudiant: {
            nom_complet: string;
            email: string;
            niveau: string;
            maladie_chronique: boolean;
        };
        absence: {
            modules: string[];
            type: string;
            date_absence_debut: Date;
            date_absence_fin: Date;
            date_soumission: Date;
        };
        description: string;
        document_url: string;
        status: string;
        commentaire: string;
    }>;
    validerJustificatif(id: number, commentaire?: string, auth_sender?: string): Promise<{
        id: number;
        matiereIds: number[];
        dateAbsenceDebut: Date;
        dateAbsenceFin: Date;
        typeJustification: string;
        raison: string;
        fileUrl: string;
        status: string;
        studentAuthId: string;
        commentaire: string;
        createdAt: Date;
    }>;
    getFcmToken(authId: string): Promise<string | null>;
    refuserJustificatif(id: number, commentaire?: string, auth_sender?: string): Promise<{
        id: number;
        matiereIds: number[];
        dateAbsenceDebut: Date;
        dateAbsenceFin: Date;
        typeJustification: string;
        raison: string;
        fileUrl: string;
        status: string;
        studentAuthId: string;
        commentaire: string;
        createdAt: Date;
    }>;
    private getScolariteAgent;
    getNiveauxAutorises(authId: string): Promise<string[]>;
    getAllPlanning(authId: string): Promise<{
        agent: {
            nom: string;
            prenom: string;
            niveaux_autorises: string[];
            cycle_responsable: string;
        };
        planning: Record<string, any>;
    }>;
    getExamens(authId: string): Promise<{
        agent: {
            nom: string;
            prenom: string;
            niveaux_autorises: string[];
            cycle_responsable: string;
        };
        examens: Record<string, any>;
    }>;
    getEmploiDuTemps(authId: string, filters?: FilterEmploiDto): Promise<{
        agent: {
            nom: string;
            prenom: string;
            niveaux_autorises: string[];
            cycle_responsable: string;
        };
        filters_applied: {
            niveau: string;
            specialite: string;
        };
        emploi_du_temps: Record<string, any>;
    }>;
    private groupEmploiBySpecAndDay;
    private groupExamenBySpec;
    getSpecialitesDisponibles(authId: string): Promise<Record<string, string[]>>;
    private niveauUtiliseSpecialite;
    getFiltresExamen(authId: string): Promise<{
        niveaux: string[];
        matieresByNiveau: Record<string, {
            id: number;
            nom: string;
        }[]>;
        specialitesByNiveau: Record<string, string[]>;
        salles: string[];
        dates: string[];
    }>;
    getSpecialitesBySituation(situation: string): Promise<{
        situation: string;
        utiliseSpecialite: boolean;
        specialites: string[];
    }>;
    getEtudiantsPourExamen(authId: string, situation: string, matiereId: number, salle: string, dateStr: string, specialite?: string, search?: string): Promise<{
        message?: string;
        entete: string;
        examen: {
            id: number;
            matiere: string;
            salle: string;
            date: string;
            heureDebut: string;
            heureFin: string;
        };
        dejaValide: boolean;
        stats: {
            totalInscrits: number;
            totalAbsents: number;
        };
        etudiants: {
            num: number;
            auth_id: any;
            nom: any;
            prenom: any;
            matricule: any;
            specialite: any;
            statut: string;
        }[];
    }>;
    validerAbsencesExamen(authId: string, dto: CreateAbsenceExamenDto): Promise<{
        message: string;
        id: number;
    }>;
    getHistoriqueAbsencesExamen(authId: string, searchSalle?: string): Promise<{
        totalLignes: number;
        totalInscrits: number;
        totalAbsents: number;
        absences: {
            absenceId: number;
            examenId: number;
            salle: string;
            niveau: string;
            module: string;
            specialite: string;
            typeSeance: string;
            date: string;
            heureDebut: string;
            effectif: number;
            nbAbsents: number;
        }[];
    }>;
    rechercherAbsencesExamenParEtudiant(authId: string, searchEtud: string, dateStr?: string): Promise<{
        date: string;
        etudiants: {
            auth_id: string;
            nom: string;
            prenom: string;
            matricule: string;
            niveau: string;
            specialite: string;
            nbAbsences: number;
            seances: {
                absenceId: number;
                module: string;
                salle: string;
                heureDebut: string;
            }[];
        }[];
    }>;
    getEtudiantsPourModification(authId: string, absenceId: number, search?: string): Promise<{
        entete: string;
        absenceId: number;
        examenId: number;
        salle: string;
        niveau: string;
        module: string;
        specialite: string;
        date: string;
        heureDebut: string;
        typeSeance: string;
        stats: {
            totalInscrits: number;
            totalAbsents: number;
        };
        etudiants: {
            num: number;
            auth_id: string;
            nom: string;
            prenom: string;
            matricule: string;
            specialite: string;
            statut: string;
        }[];
    } | {
        message: string;
        entete: string;
        absenceId: number;
        examenId: number;
        salle: string;
        niveau: string;
        module: string;
        specialite: string;
        date: string;
        heureDebut: string;
        typeSeance: string;
        stats: {
            totalInscrits: number;
            totalAbsents: number;
        };
        etudiants: {
            num: number;
            auth_id: string;
            nom: string;
            prenom: string;
            matricule: string;
            specialite: string;
            statut: string;
        }[];
    }>;
    modifierAbsencesExamen(authId: string, absenceId: number, dto: ModifierAbsenceExamenDto): Promise<{
        message: string;
        id: number;
        nbAbsents: number;
    }>;
    getHistoriqueMessages(authId: string, search?: string): Promise<{
        total: number;
        nbNonLus: number;
        messages: {
            id: number;
            nom: string;
            prenom: string;
            sujet: string;
            description: string;
            statut: string;
            user: string;
            createdAt: Date;
        }[];
    }>;
    getHistoriqueMessagesAdmin(authId: string, search?: string): Promise<{
        total: number;
        nbNonLus: number;
        messages: {
            id: number;
            nom: string;
            prenom: string;
            sujet: string;
            apercu: string;
            statut: string;
            user: string;
            createdAt: Date;
        }[];
    }>;
    getDetailMessageAdmin(authId: string, contactId: number): Promise<{
        id: number;
        nom: string;
        prenom: string;
        sujet: string;
        description: string;
        statut: string;
        user: string;
        createdAt: Date;
    }>;
}
