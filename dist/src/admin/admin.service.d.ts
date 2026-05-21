import { CreateEtudiantDto, CreateProfDto, CreateScolariteDto, UpdateScolariteDto } from './dto/create-admin.dto';
import { PrismaService } from '../prisma.service';
export declare class AdminService {
    private prisma;
    private supabaseAdmin;
    constructor(prisma: PrismaService);
    getAbsencesByModules(niveau: string, specialite: string | null): Promise<{
        module: string;
        percentage: number;
        activeStudents: number;
    }[]>;
    getAvailableNiveaux(): Promise<string[]>;
    getAvailableSpecialites(): Promise<string[]>;
    getDashboardData(niveau?: string, specialite?: string | null): Promise<{
        stats: {
            currentDate: string;
            absencesToday: number;
            absencesTrend: {
                percentage: string;
                isUp: boolean;
            };
            chronicDiseases: number;
            procheExclusion: number;
            globalRate: string;
        };
        chart: {
            module: string;
            percentage: number;
            activeStudents: number;
        }[];
    }>;
    getOrderedStudents(): Promise<{
        nom: string;
        prenom: string;
        fullName: string;
        email: string;
        niveau: string;
        specialite: string;
        groupe: number;
        matricule: string;
        authId: string;
        maladieCr: boolean;
        date_naissance: Date;
        willaya_naiss: string;
    }[]>;
    archiveStudent(authId: string): Promise<{
        authId: string | null;
        nom: string;
        prenom: string;
        email: string;
        specialite: string | null;
        groupe: number | null;
        matricule: string;
        maladeCr: boolean;
        id: number;
        situation: string;
        section: string | null;
        willaya_naiss: string | null;
        commune: string | null;
        date_naissance: Date | null;
        dateArchived: Date;
    }>;
    getArchivedList(): Promise<{
        authId: string;
        nom: string;
        prenom: string;
        fullName: string;
        niveau: string;
        matricule: string;
        email: string;
        specialite: string;
        groupe: number;
        maladieCr: boolean;
        date_naissance: Date;
        willaya_naiss: string;
    }[]>;
    restoreStudent(authId: string): Promise<{
        nom: string;
        prenom: string;
        email: string;
        specialite: string | null;
        groupe: number;
        matricule: string;
        maladeCr: boolean;
        id: number;
        situation: string;
        auth_id: string | null;
        role: string;
        etablissement: string;
        section: string;
        willaya_naiss: string;
        commune: string;
        date_naissance: Date;
        fcmToken: string | null;
    }>;
    updateEtudiantWithPassword(authId: string, updateData: any): Promise<{
        nom: string;
        prenom: string;
        email: string;
        specialite: string | null;
        groupe: number;
        matricule: string;
        maladeCr: boolean;
        id: number;
        situation: string;
        auth_id: string | null;
        role: string;
        etablissement: string;
        section: string;
        willaya_naiss: string;
        commune: string;
        date_naissance: Date;
        fcmToken: string | null;
    }>;
    updateEtudiantArchivees(authId: string, updateData: any): Promise<{
        authId: string | null;
        nom: string;
        prenom: string;
        email: string;
        specialite: string | null;
        groupe: number | null;
        matricule: string;
        maladeCr: boolean;
        id: number;
        situation: string;
        section: string | null;
        willaya_naiss: string | null;
        commune: string | null;
        date_naissance: Date | null;
        dateArchived: Date;
    }>;
    createEtudiant(data: CreateEtudiantDto): Promise<{
        nom: string;
        prenom: string;
        email: string;
        specialite: string | null;
        groupe: number;
        matricule: string;
        maladeCr: boolean;
        id: number;
        situation: string;
        auth_id: string | null;
        role: string;
        etablissement: string;
        section: string;
        willaya_naiss: string;
        commune: string;
        date_naissance: Date;
        fcmToken: string | null;
    }>;
    getAllEnseignantsWithModules(): Promise<{
        fullname: string;
        modules: string;
        description: string | null;
        nom: string;
        prenom: string;
        email: string;
        auth_id: string | null;
        role: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        id_prof: number;
    }[]>;
    getEnseignantsArchivesWithModules(): Promise<{
        fullname: string;
        modules: string;
        description: string;
        authId: string | null;
        nom: string;
        prenom: string;
        email: string;
        id: number;
        willaya_naiss: string;
        date_naissance: Date;
        dateArchived: Date;
    }[]>;
    archiveEnseignant(auth_id: string): Promise<{
        description: string | null;
        nom: string;
        prenom: string;
        email: string;
        auth_id: string | null;
        role: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        id_prof: number;
    }>;
    restoreEnseignant(auth_id: string): Promise<{
        description: string | null;
        nom: string;
        prenom: string;
        email: string;
        auth_id: string | null;
        role: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        id_prof: number;
    }>;
    createProf(data: CreateProfDto): Promise<{
        description: string | null;
        nom: string;
        prenom: string;
        email: string;
        auth_id: string | null;
        role: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        id_prof: number;
    }>;
    updateProfArchivees(authId: string, updateData: any): Promise<{
        description: string;
        authId: string | null;
        nom: string;
        prenom: string;
        email: string;
        id: number;
        willaya_naiss: string;
        date_naissance: Date;
        dateArchived: Date;
    }>;
    updateProfWithPassword(authId: string, updateData: any): Promise<{
        description: string | null;
        nom: string;
        prenom: string;
        email: string;
        auth_id: string | null;
        role: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        id_prof: number;
    }>;
    getAllScolariteMembers(): Promise<{
        nom: string;
        prenom: string;
        email: string;
        auth_id: string;
        cycle_responsable: string;
    }[]>;
    createScolarite(data: CreateScolariteDto): Promise<any>;
    updateScolarite(auth_id: string, updateData: UpdateScolariteDto): Promise<{
        nom: string;
        prenom: string;
        email: string;
        id: string;
        auth_id: string | null;
        role: string;
        niveaux_autorises: string[];
        cycle_responsable: string | null;
    }>;
    deleteScolarite(auth_id: string): Promise<{
        nom: string;
        prenom: string;
        email: string;
        id: string;
        auth_id: string | null;
        role: string;
        niveaux_autorises: string[];
        cycle_responsable: string | null;
    }>;
    getEmploiRegroupe(niveau: string): Promise<{}>;
    getExamensRegroupes(niveau: string): Promise<any[] | Record<string, any[]>>;
    private formatTime;
    getExamensRegroupesRemp(niveau: string): Promise<any[] | Record<string, any[]>>;
    getEtudiantsEnAlerteExclusion(): Promise<{
        configGenerale: {
            seuil: any;
            methode: any;
        };
        etudiantsEnAlerte: any[];
    }>;
    updateGlobalExclusionConfig(newSeuil: number, newMethode: boolean): Promise<{
        success: boolean;
        message: string;
        newSeuil: number;
        newMethode: string;
    }>;
    getDossierExclusionEtudiant(authId: string, matiereId: number): Promise<{
        nomComplet: string;
        module: string;
        absJustifiee: number;
        absNonJustifiee: number;
        historique: {
            date: string;
            intervalleHeure: string;
            isJustified: boolean;
        }[];
        maladeCr: boolean;
    }>;
    prononcerExclusion(studentAuthId: string, matiereId: number): Promise<{
        success: boolean;
        message: string;
        data: {
            studentAuthId: string;
            matiereId: number;
            id: number;
            status: string;
            dateDecision: Date;
        };
    }>;
    accorderDerogation(studentAuthId: string, matiereId: number): Promise<{
        studentAuthId: string;
        matiereId: number;
        id: number;
        status: string;
        dateDecision: Date;
    }>;
    getAdminProfile(authId: string): Promise<{
        nomComplet: string;
    }>;
    getUnreadNotifications(): Promise<{
        id: number;
        authId: string;
        senderName: string;
        message: string;
        titre: string;
        role: string;
        date: string;
    }[]>;
    markAsRead(id: number): Promise<{
        description: string;
        authId: string;
        id: number;
        createdAt: Date;
        role: string;
        user: string;
        sujet: string;
        senderName: string;
        statut: string;
    }>;
    getFcmToken(authId: string): Promise<string | null>;
    respondAndNotify(targetAuthId: string, title: string, content: string, auth_sender: any): Promise<{
        title: string;
        id: number;
        createdAt: Date;
        content: string;
        from: string;
        auth_sender: string;
        targetStudentId: string[];
        targetGroup: number[];
        targetSituation: string | null;
        isGlobal: boolean;
    }>;
    searchEtudiants(query: string): Promise<{
        fullname: string;
        nom: string;
        prenom: string;
        email: string;
        specialite: string;
        groupe: number;
        matricule: string;
        maladeCr: boolean;
        situation: string;
        auth_id: string;
        willaya_naiss: string;
        date_naissance: Date;
    }[]>;
    searchEtudiantsArchives(query: string): Promise<{
        fullname: string;
        authId: string;
        nom: string;
        prenom: string;
        email: string;
        specialite: string;
        groupe: number;
        matricule: string;
        maladeCr: boolean;
        situation: string;
        willaya_naiss: string;
        date_naissance: Date;
    }[]>;
    searchEnseignants(query: string): Promise<{
        modules: string;
        fullname: string;
        description: string | null;
        nom: string;
        prenom: string;
        email: string;
        auth_id: string | null;
        role: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        id_prof: number;
    }[]>;
    searchEnseignantsArchives(query: string): Promise<{
        modules: string;
        fullname: string;
        description: string;
        authId: string | null;
        nom: string;
        prenom: string;
        email: string;
        id: number;
        willaya_naiss: string;
        date_naissance: Date;
        dateArchived: Date;
    }[]>;
}
