import { AdminService } from './admin.service';
import { ArchiveStudentDto, CreateEtudiantDto, CreateProfDto, CreateScolariteDto, UpdateEtudiantDto, UpdateProfDto, UpdateScolariteDto } from './dto/create-admin.dto';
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
            count: number;
        }[];
    }>;
    getNiveaux(): Promise<string[]>;
    getSpecialites(): Promise<string[]>;
    getChartData(niveau: string, specialite: string | null): Promise<{
        module: string;
        count: number;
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
    }[]>;
    archiveStudent(archiveDto: ArchiveStudentDto): Promise<{
        id: number;
        situation: string;
        specialite: string | null;
        groupe: number | null;
        email: string;
        nom: string;
        prenom: string;
        section: string | null;
        willaya_naiss: string | null;
        commune: string | null;
        date_naissance: Date | null;
        maladeCr: boolean;
        matricule: string;
        authId: string | null;
        dateArchived: Date;
    }>;
    getArchives(): Promise<{
        fullName: string;
        matricule: string;
        email: string;
        specialite: string;
        groupe: number;
        lastNiveau: string;
        maladieCr: boolean;
        archiveDate: string;
    }[]>;
    restore(archiveDto: ArchiveStudentDto): Promise<{
        id: number;
        situation: string;
        specialite: string | null;
        groupe: number;
        email: string;
        auth_id: string | null;
        role: string;
        nom: string;
        prenom: string;
        etablissement: string;
        section: string;
        willaya_naiss: string;
        commune: string;
        date_naissance: Date;
        maladeCr: boolean;
        matricule: string;
    }>;
    deleteFromArchive(archiveDto: ArchiveStudentDto): Promise<{
        id: number;
        situation: string;
        specialite: string | null;
        groupe: number | null;
        email: string;
        nom: string;
        prenom: string;
        section: string | null;
        willaya_naiss: string | null;
        commune: string | null;
        date_naissance: Date | null;
        maladeCr: boolean;
        matricule: string;
        authId: string | null;
        dateArchived: Date;
    }>;
    deleteStudent(archiveDto: ArchiveStudentDto): Promise<{
        id: number;
        situation: string;
        specialite: string | null;
        groupe: number;
        email: string;
        auth_id: string | null;
        role: string;
        nom: string;
        prenom: string;
        etablissement: string;
        section: string;
        willaya_naiss: string;
        commune: string;
        date_naissance: Date;
        maladeCr: boolean;
        matricule: string;
    }>;
    updateEtudiant(authId: string, updateData: UpdateEtudiantDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: number;
            situation: string;
            specialite: string | null;
            groupe: number;
            email: string;
            auth_id: string | null;
            role: string;
            nom: string;
            prenom: string;
            etablissement: string;
            section: string;
            willaya_naiss: string;
            commune: string;
            date_naissance: Date;
            maladeCr: boolean;
            matricule: string;
        };
    }>;
    updateEtudiantArchivees(authId: string, updateData: UpdateEtudiantDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: number;
            situation: string;
            specialite: string | null;
            groupe: number | null;
            email: string;
            nom: string;
            prenom: string;
            section: string | null;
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
            id: number;
            situation: string;
            specialite: string | null;
            groupe: number;
            email: string;
            auth_id: string | null;
            role: string;
            nom: string;
            prenom: string;
            etablissement: string;
            section: string;
            willaya_naiss: string;
            commune: string;
            date_naissance: Date;
            maladeCr: boolean;
            matricule: string;
        };
    }>;
}
export declare class AdminControllerEnseignants {
    private readonly adminService;
    private readonly prisma;
    constructor(adminService: AdminService, prisma: PrismaService);
    getEnseignants(): Promise<{
        modules: string;
        email: string;
        auth_id: string | null;
        role: string;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        id_prof: number;
        description: string | null;
    }[]>;
    getArchivesProf(): Promise<{
        success: boolean;
        data: {
            modules: string;
            id: number;
            email: string;
            nom: string;
            prenom: string;
            willaya_naiss: string;
            date_naissance: Date;
            authId: string | null;
            dateArchived: Date;
            description: string;
        }[];
    }>;
    archiveEnseignant(archiveDto: ArchiveStudentDto): Promise<{
        message: string;
    }>;
    restoreProf(archiveDto: ArchiveStudentDto): Promise<{
        message: string;
        data: {
            email: string;
            auth_id: string | null;
            role: string;
            nom: string;
            prenom: string;
            willaya_naiss: string;
            date_naissance: Date;
            id_prof: number;
            description: string | null;
        };
    }>;
    createProf(createData: CreateProfDto): Promise<{
        success: boolean;
        message: string;
        data: {
            email: string;
            auth_id: string | null;
            role: string;
            nom: string;
            prenom: string;
            willaya_naiss: string;
            date_naissance: Date;
            id_prof: number;
            description: string | null;
        };
    }>;
    updateProfArchivees(authId: string, updateData: UpdateProfDto): Promise<{
        success: boolean;
        message: string;
        data: {
            id: number;
            email: string;
            nom: string;
            prenom: string;
            willaya_naiss: string;
            date_naissance: Date;
            authId: string | null;
            dateArchived: Date;
            description: string;
        };
    }>;
    updateProf(authId: string, updateData: UpdateProfDto): Promise<{
        success: boolean;
        message: string;
        data: {
            email: string;
            auth_id: string | null;
            role: string;
            nom: string;
            prenom: string;
            willaya_naiss: string;
            date_naissance: Date;
            id_prof: number;
            description: string | null;
        };
    }>;
    deleteProFromArchive(archiveDto: ArchiveStudentDto): Promise<{
        id: number;
        email: string;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        authId: string | null;
        dateArchived: Date;
        description: string;
    }>;
    deleteProf(archiveDto: ArchiveStudentDto): Promise<{
        email: string;
        auth_id: string | null;
        role: string;
        nom: string;
        prenom: string;
        willaya_naiss: string;
        date_naissance: Date;
        id_prof: number;
        description: string | null;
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
            id: string;
            email: string;
            auth_id: string | null;
            role: string;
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
