export declare class CreateAuthProfDto {
    email: string;
    password: string;
}
export declare class ResetPasswordDto {
    email: string;
    otp: string;
    newPassword: string;
}
export declare class UpdatePasswordDto {
    currentPassword: string;
    newPassword: string;
}
