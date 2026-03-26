import { PrismaService } from '../prisma.service';
import { SupabaseService } from '../auth-student/auth/supabase/supabase.service';
export declare class GetProfileService {
    private prisma;
    private supabase;
    constructor(prisma: PrismaService, supabase: SupabaseService);
    getStudentProfile(authId: string): Promise<{
        nom: string;
        prenom: string;
        photo_url: string;
        situation: string;
        groupe: number;
        specialite: string;
        willaya_naiss: string;
        date_naissance: Date;
    }>;
    getProfProfile(authId: string): Promise<{
        nom: string;
        prenom: string;
        photo_url: string;
        willaya_naiss: string;
        date_naissance: Date;
        description: string;
    }>;
    getStatsDashboardProf(profAuthId: string): Promise<any[]>;
    getScolariteProfile(authId: string): Promise<{
        nom_complet: string;
        email: string;
        role: string;
        etablissement: string;
        statut: string;
        niveaux_autorises: any;
        cycle_responsable: any;
    getStatsDashboardProf(profAuthId: string): Promise<{
        professorName: string;
        todayDate: string;
        statistics: any[];
    }>;
}
