import { GetProfileService } from './get-profile.service';
export declare class GetProfileController {
    private readonly getProfileService;
    constructor(getProfileService: GetProfileService);
    getMyProfile(req: any): Promise<{
        nom: string;
        prenom: string;
        photo_url: string;
    }>;
}
