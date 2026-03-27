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
        nom: string;
        prenom: string;
        photo_url: string;
        willaya_naiss: string;
        date_naissance: Date;
        description: string;
    }>;
    handleGetProfStats(req: any): Promise<{
        professorName: string;
        todayDate: string;
        statistics: any[];
    }>;
}
