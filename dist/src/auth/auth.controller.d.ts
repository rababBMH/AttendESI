import { AuthService } from './auth.service';
import { AuthCredentialsDto } from './dto/create-auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    findAll(AuthCredentialsDto: AuthCredentialsDto): Promise<{
        message: string;
        access_token: string;
        refresh_token: string;
        expires_in: number;
        user: import("@supabase/auth-js").User;
    }>;
    refresh(refreshToken: string): Promise<import("@supabase/auth-js").Session>;
    logOut(): Promise<{
        message: string;
    }>;
    sync(): Promise<any[]>;
}
