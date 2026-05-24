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
        email: string;
        id: number;
        nom: string;
        prenom: string;
        situation: string;
        groupe: number | null;
        section: string | null;
        specialite: string | null;
        willaya_naiss: string | null;
        commune: string | null;
        date_naissance: Date | null;
        maladeCr: boolean;
        matricule: string;
        authId: string | null;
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
        email: string;
        role: string;
        id: number;
        auth_id: string | null;
        nom: string;
        prenom: string;
        etablissement: string;
        situation: string;
        groupe: number;
        section: string;
        specialite: string | null;
        willaya_naiss: string;
        commune: string;
        date_naissance: Date;
        maladeCr: boolean;
        matricule: string;
        fcmToken: string | null;
    }>;
    updateEtudiantWithPassword(authId: string, updateData: any): Promise<{
        email: string;
        role: string;
        id: number;
        auth_id: string | null;
        nom: string;
        prenom: string;
        etablissement: string;
        situation: string;
        groupe: number;
        section: string;
        specialite: string | null;
        willaya_naiss: string;
        commune: string;
        date_naissance: Date;
        maladeCr: boolean;
        matricule: string;
        fcmToken: string | null;
    }>;
    updateEtudiantArchivees(authId: string, updateData: any): Promise<{
        email: string;
        id: number;
        nom: string;
        prenom: string;
        situation: string;
        groupe: number | null;
        section: string | null;
        specialite: string | null;
        willaya_naiss: string | null;
        commune: string | null;
        date_naissance: Date | null;
        maladeCr: boolean;
        matricule: string;
        authId: string | null;
        dateArchived: Date;
    }>;
    createEtudiant(data: CreateEtudiantDto): Promise<{
        email: string;
        role: string;
        id: number;
        auth_id: string | null;
        nom: string;
        prenom: string;
        etablissement: string;
        situation: string;
        groupe: number;
        section: string;
        specialite: string | null;
        willaya_naiss: string;
        commune: string;
        date_naissance: Date;
        maladeCr: boolean;
        matricule: string;
        fcmToken: string | null;
    }>;
    getAllEnseignantsWithModules(): Promise<{
        fullname: string;
        modules: string[];
        email: string;
        role: string;
        description: string | null;
        auth_id: string | null;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        id_prof: number;
    }[]>;
    getEnseignantsArchivesWithModules(): Promise<{
        fcmToken: any;
        role: string;
        fullname: string;
        modules: any[];
        email: string;
        description: string;
        auth_id: string | null;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        id_prof: number;
    }[]>;
    archiveEnseignant(auth_id: string): Promise<{
        email: string;
        role: string;
        description: string | null;
        auth_id: string | null;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        id_prof: number;
    }>;
    restoreEnseignant(auth_id: string): Promise<{
        email: string;
        role: string;
        description: string | null;
        auth_id: string | null;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        id_prof: number;
    }>;
    createProf(data: CreateProfDto): Promise<{
        email: string;
        role: string;
        description: string | null;
        auth_id: string | null;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        id_prof: number;
    }>;
    updateProfArchivees(authId: string, updateData: any): Promise<{
        role: string;
        fullname: string;
        modules: string[];
        fcmToken: any;
        email: string;
        description: string;
        auth_id: string | null;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        id_prof: number;
    }>;
    updateProfWithPassword(authId: string, updateData: any): Promise<{
        fullname: string;
        modules: string[];
        email: string;
        role: string;
        description: string | null;
        auth_id: string | null;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        id_prof: number;
    }>;
    getAllScolariteMembers(): Promise<{
        email: string;
        auth_id: string;
        nom: string;
        prenom: string;
        cycle_responsable: string;
    }[]>;
    createScolarite(data: CreateScolariteDto): Promise<any>;
    updateScolarite(auth_id: string, updateData: UpdateScolariteDto): Promise<{
        email: string;
        role: string;
        id: string;
        auth_id: string | null;
        nom: string;
        prenom: string;
        niveaux_autorises: string[];
        cycle_responsable: string | null;
    }>;
    deleteScolarite(auth_id: string): Promise<{
        email: string;
        role: string;
        id: string;
        auth_id: string | null;
        nom: string;
        prenom: string;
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
            id: number;
            status: string;
            studentAuthId: string;
            matiereId: number;
            dateDecision: Date;
        };
    }>;
    accorderDerogation(studentAuthId: string, matiereId: number): Promise<{
        id: number;
        status: string;
        studentAuthId: string;
        matiereId: number;
        dateDecision: Date;
    }>;
    afficherparametres(): Promise<{
        seuil: number;
        Methode_calcule: boolean;
    }>;
    rechercherDansListeExclusion(listeExclusion: any, query: string): Promise<any>;
    getAdminProfile(authId: string): Promise<{
        nomComplet: string;
    }>;
    rechercherEtudiant(query: string): Promise<void>;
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
        role: string;
        user: string;
        description: string;
        id: number;
        createdAt: Date;
        sujet: string;
        senderName: string;
        authId: string;
        statut: string;
    }>;
    getFcmToken(authId: string): Promise<string | null>;
    respondAndNotify(targetAuthId: string, title: string, content: string, auth_sender: any): Promise<{
        title: string;
        id: number;
        content: string;
        createdAt: Date;
        from: string;
        auth_sender: string;
        targetStudentId: string[];
        targetGroup: number[];
        targetSituation: string | null;
        isGlobal: boolean;
    }>;
    searchEtudiants(query: string): Promise<{
        fullname: string;
        email: string;
        auth_id: string;
        nom: string;
        prenom: string;
        situation: string;
        groupe: number;
        specialite: string;
        willaya_naiss: string;
        date_naissance: Date;
        maladeCr: boolean;
        matricule: string;
    }[]>;
    searchEtudiantsArchives(query: string): Promise<{
        fullname: string;
        email: string;
        nom: string;
        prenom: string;
        situation: string;
        groupe: number;
        specialite: string;
        willaya_naiss: string;
        date_naissance: Date;
        maladeCr: boolean;
        matricule: string;
        authId: string;
    }[]>;
    searchEnseignants(query: string): Promise<{
        modules: string;
        fullname: string;
        email: string;
        role: string;
        description: string | null;
        auth_id: string | null;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        fcmToken: string | null;
        id_prof: number;
    }[]>;
    searchEnseignantsArchives(query: string): Promise<{
        modules: string;
        fullname: string;
        email: string;
        description: string;
        auth_id: string | null;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        id_prof: number;
        dateArchived: Date;
    }[]>;
    importSallesFromExcel(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        count: number;
    }>;
    importMatieresFromExcel(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        count: number;
    }>;
    importEmploisFromExcel(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        count: number;
    }>;
    importExamensFromExcel(file: Express.Multer.File, examType: 'EMD' | 'REMPLACEMENT'): Promise<{
        success: boolean;
        message: string;
        count: number;
    }>;
    importProfesseursFromExcel(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
    }>;
    importEtudiantsFromExcel(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
    }>;
}
