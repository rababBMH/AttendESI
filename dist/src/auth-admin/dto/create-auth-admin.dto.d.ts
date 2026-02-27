import { CreateAuthProfDto } from '../../auth-prof/dto/create-auth-prof.dto';
export declare class CreateAuthAdminDto extends CreateAuthProfDto {
}
export declare class ResetPasswordDto {
    email: string;
    otp: string;
    newPassword: string;
}
