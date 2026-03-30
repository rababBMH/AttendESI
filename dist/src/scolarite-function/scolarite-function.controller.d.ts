import { ScolariteFunctionService } from './scolarite-function.service';
import { FilterPlanningDto } from './dto/update-scolarite-function.dto';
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
        total_absents: number;
        total_justificatifs: number;
        graphique_justification: {
            valide: number;
            en_attente: number;
            refuse: number;
            non_justifie: number;
        };
    } | {
        type_seance_filtre: string;
        types_disponibles: string[];
        total_absences: number;
        total_justificatifs: number;
        graphique_justification: {
            valide: number;
            en_attente: number;
            refuse: number;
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
    getPlanning(req: any, filters?: FilterPlanningDto): Promise<{
        agent: {
            nom: string;
            prenom: string;
            niveaux_autorises: string[];
            cycle_responsable: string;
        };
        filters_applied: {
            niveau: string;
            type: "emploi_du_temps" | "examen" | "all";
            specialite: string;
            semestre: string;
        };
        planning: Record<string, any>;
    }>;
    getNiveaux(req: any): Promise<{
        niveaux_autorises: string[];
    }>;
    getSpecialites(req: any): Promise<Record<string, string[]>>;
}
