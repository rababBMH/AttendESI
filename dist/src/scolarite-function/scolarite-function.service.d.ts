import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
import { CreateContactAdminScolariteDto } from '../contacter-admin/dto/create-contacter-admin.dto';
import { UploadedFileInfo } from '../common/interfaces/uploaded-file.interface';
import { SupabaseClient } from '@supabase/supabase-js';
import { FilterPlanningDto } from '../emploi/dto/update-emploi.dto';
export declare class ScolariteFunctionService {
    private prisma;
    private supabase;
    supabasec: SupabaseClient;
    constructor(prisma: PrismaService, supabase: SupabaseService);
    private getNiveauxVisibles;
    private getMatiereIds;
    private countAbsences;
    getAbsencesDashboard(authId: string): Promise<{
        utilisateur: {
            nom: string;
            prenom: string;
        };
        cycle_responsable: any;
        niveaux_autorises: string[];
        niveaux_superieur: any;
        niveaux_preparatoire: any;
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
        niveaux_autorises: any;
        cycle_responsable: any;
    }>;
    uploadTempFiles(files: Express.Multer.File[]): Promise<UploadedFileInfo[]>;
    deleteTempFile(filename: string): Promise<{
        message: string;
    }>;
    createContact(dto: CreateContactAdminScolariteDto, authId: string): Promise<any>;
    private getSenderInfo;
    getGraphiqueJustification(authId: string, typeSeance?: string): Promise<{
        type_seance_filtre: string;
        types_disponibles: string[];
        total_justificatifs: number;
        graphique_justification: {
            justifie: number;
            en_attente: number;
            rejete: number;
            non_justifie: number;
        };
    }>;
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
    getJustificatifs(authId: string, search?: string, date?: string): Promise<{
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
    validerJustificatif(id: number, commentaire?: string): Promise<{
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
    refuserJustificatif(id: number, commentaire?: string): Promise<{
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
            niveaux_autorises: any;
            cycle_responsable: any;
        };
        planning: Record<string, any>;
    }>;
    getPlanning(authId: string, filters?: FilterPlanningDto): Promise<{
        agent: {
            nom: string;
            prenom: string;
            niveaux_autorises: any;
            cycle_responsable: any;
        };
        filters_applied: {
            niveau: any;
            type: any;
            specialite: any;
            semestre: any;
        };
        planning: Record<string, any>;
    }>;
    private groupEmploiBySpecAndDay;
    private groupExamenBySpec;
    getSpecialitesDisponibles(authId: string): Promise<Record<string, string[]>>;
}
