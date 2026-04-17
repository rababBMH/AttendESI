import { CreateEtudiantDto, CreateProfDto, CreateScolariteDto, UpdateScolariteDto } from './dto/create-admin.dto';
import { PrismaService } from '../prisma.service';
export declare class AdminService {
    private prisma;
    private supabaseAdmin;
    constructor(prisma: PrismaService);
    getAbsencesByModules(niveau: string, specialite: string | null): Promise<{
        module: string;
        count: number;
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
            count: number;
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
    }[]>;
    archiveStudent(authId: string): Promise<{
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
    getArchivedList(): Promise<{
        fullName: string;
        matricule: string;
        email: string;
        specialite: string;
        groupe: number;
        lastNiveau: string;
        maladieCr: boolean;
        archiveDate: string;
    }[]>;
    restoreStudent(authId: string): Promise<{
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
    updateEtudiantWithPassword(authId: string, updateData: any): Promise<{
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
    updateEtudiantArchivees(authId: string, updateData: any): Promise<{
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
    createEtudiant(data: CreateEtudiantDto): Promise<{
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
    getAllEnseignantsWithModules(): Promise<{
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
    getEnseignantsArchivesWithModules(): Promise<{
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
    }[]>;
    archiveEnseignant(auth_id: string): Promise<{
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
    restoreEnseignant(auth_id: string): Promise<{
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
    createProf(data: CreateProfDto): Promise<{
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
    updateProfArchivees(authId: string, updateData: any): Promise<{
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
    updateProfWithPassword(authId: string, updateData: any): Promise<{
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
    getAllScolariteMembers(): Promise<{
        email: string;
        auth_id: string;
        nom: string;
        prenom: string;
        cycle_responsable: string;
    }[]>;
    createScolarite(data: CreateScolariteDto): Promise<any>;
    updateScolarite(auth_id: string, updateData: UpdateScolariteDto): Promise<{
        id: string;
        email: string;
        auth_id: string | null;
        role: string;
        nom: string;
        prenom: string;
        niveaux_autorises: string[];
        cycle_responsable: string | null;
    }>;
    deleteScolarite(auth_id: string): Promise<{
        id: string;
        email: string;
        auth_id: string | null;
        role: string;
        nom: string;
        prenom: string;
        niveaux_autorises: string[];
        cycle_responsable: string | null;
    }>;
}
