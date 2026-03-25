import { GetProfileService } from './get-profile.service';
export declare class GetProfileController {
    private readonly getProfileService;
    constructor(getProfileService: GetProfileService);
    getMyProfile(req: any): Promise<{
        nom: string;
        prenom: string;
        photo_url: string;
        situation: string;
        groupe: number;
        specialite: string;
        willaya_naiss: string;
        date_naissance: Date;
    }>;
    getProfProfile(req: any): Promise<{
        description: string;
        nom: string;
        prenom: string;
        photo_url: string;
        willaya_naiss: string;
        date_naissance: Date;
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
    handleGetProfStats(req: any): Promise<any[]>;
}
