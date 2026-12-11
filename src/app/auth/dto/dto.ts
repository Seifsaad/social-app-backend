import {Gender} from "../enum/enum";

export interface RegisterDto{
    userName: string;
    email: string;
    password: string;
    phoneNumber?: string;
    gender?: Gender;
}

export interface LoginDto{
    email: string;
    password: string;
    fcmToken?: string;
}

export interface SendOtpDto{
    email: string;
}

export interface VerifyAccountDto{
    email: string;
    code: string;
}

export interface Enable2StepVerificationDto{
    email: string;
    code: string;
}

export interface VerifyToLoginDto{
    email: string;
    code: string;
    fcmToken?: string;
}

export interface GoogleLoginDto {
    idToken: string;
    fcmToken?: string;
}

export interface RefreshTokenDto {
    refreshToken?: string;
}

export interface LogoutDto {
    refreshToken?: string;
    fcmToken?: string;
}

export interface ForgotPasswordDto {
    email: string;
}

export interface ResetPasswordDto {
    email: string;
    code: string;
    newPassword: string;
}