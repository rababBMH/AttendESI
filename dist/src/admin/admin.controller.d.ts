import { AdminService } from './admin.service';
import { ArchiveStudentDto, ConfigurerSeuilDto, CreateEtudiantDto, CreateProfDto, CreateScolariteDto, ExclusionActionDto, SendReplyDto, UpdateEtudiantDto, UpdateProfDto, UpdateScolariteDto } from './dto/create-admin.dto';
import { PrismaService } from '../prisma.service';
export declare class AdminController {
    private readonly adminService;
    private readonly prisma;
    constructor(adminService: AdminService, prisma: PrismaService);
    getDashboard(): Promise<{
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
    getNiveaux(): Promise<string[]>;
    getSpecialites(): Promise<string[]>;
    getChartData(niveau: string, specialite: string | null): Promise<{
        module: string;
        percentage: number;
        activeStudents: number;
    }[]>;
}
export declare class AdminControllerEtudiants {
    private readonly adminService;
    private readonly prisma;
    constructor(adminService: AdminService, prisma: PrismaService);
    getStudents(): Promise<{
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
    archiveStudent(archiveDto: ArchiveStudentDto): Promise<{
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
    getArchives(): Promise<{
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
    restore(archiveDto: ArchiveStudentDto): Promise<{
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
    deleteFromArchive(archiveDto: ArchiveStudentDto): Promise<{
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
    deleteStudent(archiveDto: ArchiveStudentDto): Promise<{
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
    updateEtudiant(authId: string, updateData: UpdateEtudiantDto): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    updateEtudiantArchivees(authId: string, updateData: UpdateEtudiantDto): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    create(createData: CreateEtudiantDto): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
}
export declare class AdminControllerEnseignants {
    private readonly adminService;
    private readonly prisma;
    constructor(adminService: AdminService, prisma: PrismaService);
    getEnseignants(): Promise<{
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
    getArchivesProf(): Promise<{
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
    archiveEnseignant(archiveDto: ArchiveStudentDto): Promise<{
        message: string;
    }>;
    restoreProf(archiveDto: ArchiveStudentDto): Promise<{
        message: string;
        data: {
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
        };
    }>;
    createProf(createData: CreateProfDto): Promise<{
        success: boolean;
        message: string;
        data: {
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
        };
    }>;
    updateProfArchivees(authId: string, updateData: UpdateProfDto): Promise<{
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
    updateProf(authId: string, updateData: UpdateProfDto): Promise<{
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
    deleteProFromArchive(archiveDto: ArchiveStudentDto): Promise<{
        email: string;
        description: string;
        auth_id: string | null;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        id_prof: number;
        dateArchived: Date;
    }>;
    deleteProf(archiveDto: ArchiveStudentDto): Promise<{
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
}
export declare class AdminControllerScolarite {
    private readonly adminService;
    private readonly prisma;
    constructor(adminService: AdminService, prisma: PrismaService);
    getScolariteMembers(): Promise<{
        success: boolean;
        data: {
            email: string;
            auth_id: string;
            nom: string;
            prenom: string;
            cycle_responsable: string;
        }[];
    }>;
    createScolariteAccount(data: CreateScolariteDto): Promise<{
        success: boolean;
        message: string;
        data: any;
    }>;
    updateScolarite(authId: string, data: UpdateScolariteDto): Promise<{
        success: boolean;
        message: string;
        data: {
            email: string;
            role: string;
            id: string;
            auth_id: string | null;
            nom: string;
            prenom: string;
            niveaux_autorises: string[];
            cycle_responsable: string | null;
        };
    }>;
    deleteScolarite(authId: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
export declare class AdminControllerEmploi {
    private readonly adminService;
    private readonly prisma;
    constructor(adminService: AdminService, prisma: PrismaService);
    getForAdmin(niveau: string): Promise<{}>;
    getExamens(niveau: string): Promise<any[] | Record<string, any[]>>;
    getExamensRemplacement(niveau: string): Promise<any[] | Record<string, any[]>>;
}
export declare class AdminControllerExclusion {
    private readonly adminService;
    private readonly prisma;
    constructor(adminService: AdminService, prisma: PrismaService);
    getAlerteListe(): Promise<{
        configGenerale: {
            seuil: any;
            methode: any;
        };
        etudiantsEnAlerte: any[];
    }>;
    configureSeuil(config: ConfigurerSeuilDto): Promise<{
        success: boolean;
        message: string;
        newSeuil: number;
        newMethode: string;
    }>;
    getDossier(authId: string, stringMatiereId: string): Promise<{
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
    postExclusion(body: ExclusionActionDto): Promise<{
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
    postDerogation(body: ExclusionActionDto): Promise<{
        id: number;
        status: string;
        studentAuthId: string;
        matiereId: number;
        dateDecision: Date;
    }>;
    getParametres(): Promise<{
        seuil: number;
        Methode_calcule: boolean;
    }>;
    chercherUniquementDansExclusion(query: string): Promise<any>;
}
export declare class AdminControllerProfil {
    private readonly adminService;
    private readonly prisma;
    constructor(adminService: AdminService, prisma: PrismaService);
    getProfile(req: any): Promise<{
        nomComplet: string;
    }>;
}
export declare class AdminControllerNotification {
    private readonly adminService;
    private readonly prisma;
    constructor(adminService: AdminService, prisma: PrismaService);
    getNotifications(): Promise<{
        id: number;
        authId: string;
        senderName: string;
        message: string;
        titre: string;
        role: string;
        date: string;
    }[]>;
    updateStatus(id: string): Promise<{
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
    sendPrivateReply(body: SendReplyDto, req: any): Promise<{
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
}
export declare class AdminControllerSearch {
    private readonly adminService;
    constructor(adminService: AdminService);
    findEtudiants(q: string): Promise<{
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
    findEtudiantsArchives(q: string): Promise<{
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
    findEnseignants(q: string): Promise<{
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
    findEnseignantsArchives(q: string): Promise<{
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
}
export declare class AdminControllerImport {
    private readonly adminService;
    constructor(adminService: AdminService);
    importSalles(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        count: number;
    }>;
    importMatieres(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        count: number;
    }>;
    importEmplois(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        count: number;
    }>;
    importExamensEmd(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        count: number;
    }>;
    importExamensRemplacement(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
        count: number;
    }>;
    importProfesseurs(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
    }>;
    importEtudiants(file: Express.Multer.File): Promise<{
        success: boolean;
        message: string;
    }>;
}
