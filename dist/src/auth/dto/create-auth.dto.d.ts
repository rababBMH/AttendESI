export declare class AuthCredentialsDto {
    n_inscription: string;
    password: string;
}
export declare class forgotPasswordDto {
    email: string;
}
export declare class authCredentialsDtoemail {
    email: string;
    password: string;
}
export declare class RefreshTokenDto {
    refresh_token: string;
}
export declare class SendOtpDto {
    email: string;
}
export declare class VerifyOtpDto {
    email: string;
    token: string;
}
export declare class ResetPasswordDto {
    email: string;
    token: string;
    newPassword: string;
}
