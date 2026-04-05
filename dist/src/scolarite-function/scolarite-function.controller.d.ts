import { ScolariteFunctionService } from './scolarite-function.service';
import { CreateAbsenceExamenDto, FilterEmploiDto, RepondreContactDto } from './dto/update-scolarite-function.dto';
export declare class ScolariteFunctionController {
    private readonly scolariteFunctionService;
    constructor(scolariteFunctionService: ScolariteFunctionService);
    getAbsencesDashboard(req: any): Promise<{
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
    getGraphiqueAbsences(req: any, niveau?: string): Promise<{
        niveau_filtre: string;
        niveaux_disponibles: string[];
        total_absences: number;
        graphique_absences: {
            matiere: string;
            count: number;
            pourcentage: string;
        }[];
    }>;
    getScolariteProfile(req: any): Promise<{
        nom_complet: string;
        email: string;
        role: string;
        etablissement: string;
        statut: string;
        niveaux_autorises: string[];
        cycle_responsable: string;
    }>;
    uploadFiles(files: Express.Multer.File[]): Promise<import("../common/interfaces/uploaded-file.interface").UploadedFileInfo[]>;
    listTempFiles(): Promise<import("../common/interfaces/uploaded-file.interface").UploadedFileInfo[]>;
    deleteTempFile(filename: string): Promise<{
        message: string;
    }>;
    sendContact(files: Express.Multer.File[], sujet: string, description: string, req: any): Promise<any>;
    getGraphiqueJustification(req: any, typeSeance?: string): Promise<{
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
    getAllJustificatifs(req: any): Promise<{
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
    getJustificatifs(req: any, search?: string): Promise<{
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
    valider(id: number, commentaire?: string): Promise<{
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
    refuser(id: number, commentaire?: string): Promise<{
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
    getDetails(req: any, id: number): Promise<{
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
    getAllPlanning(req: any): Promise<{
        agent: {
            nom: string;
            prenom: string;
            niveaux_autorises: string[];
            cycle_responsable: string;
        };
        planning: Record<string, any>;
    }>;
    getEmploiDuTemps(req: any, filters?: FilterEmploiDto): Promise<{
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
    getExamens(req: any): Promise<{
        agent: {
            nom: string;
            prenom: string;
            niveaux_autorises: string[];
            cycle_responsable: string;
        };
        examens: Record<string, any>;
    }>;
    getSpecialites(req: any): Promise<Record<string, string[]>>;
    getFiltres(req: any): Promise<{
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
    getEtudiantsExamen(req: any, situation: string, matiereId: string, salle: string, date: string, specialite?: string, search?: string): Promise<{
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
        etudiants: any[];
        message: string;
    } | {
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
            auth_id: string;
            nom: string;
            prenom: string;
            matricule: string;
            specialite: string;
            statut: string;
        }[];
        message?: undefined;
    }>;
    validerAbsencesExamen(req: any, dto: CreateAbsenceExamenDto): Promise<{
        message: string;
        id: number;
    }>;
    getHistorique(req: any, salle?: string): Promise<{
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
    rechercherParEtudiant(req: any, q: string, date?: string): Promise<{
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
    getEtudiantsModification(req: any, absenceId: number, search?: string): Promise<{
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
        etudiants: any[];
        message: string;
    } | {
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
        message?: undefined;
    }>;
    modifierAbsences(req: any, absenceId: number, dto: {
        absences: string[];
        presences: string[];
    }): Promise<{
        message: string;
        id: number;
        nbAbsents: number;
    }>;
    getHistoriqueAdmin(req: any, search?: string): Promise<{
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
    getDetailAdmin(req: any, contactId: number): Promise<{
        id: number;
        nom: string;
        prenom: string;
        sujet: string;
        description: string;
        fileUrls: string[];
        statut: string;
        user: string;
        createdAt: Date;
    }>;
    repondreAdmin(req: any, contactId: number, dto: RepondreContactDto): Promise<{
        message: string;
        reponseId: number;
    }>;
}
