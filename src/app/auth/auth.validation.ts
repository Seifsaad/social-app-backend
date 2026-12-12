import { z } from "zod";
import { Gender } from "./enum/enum";

export const registerSchema = z.object({
    userName: z.string().trim().min(1, "userName is required"),
    email: z.email("Invalid email address"),
    password: z.string().min(6, "password must be at least 6 characters"),
    phoneNumber: z.string().trim().optional(),
    gender: z.enum(Gender).optional(),
});

export const sendOtpSchema = z.object({
    email: z.email("Invalid email address"),
});

export const verifyAccountSchema = z.object({
    email: z.email("Invalid email address"),
    code: z.string().trim().min(1, "code is required"),
});

export const loginSchema = z.object({
    email: z.email("Invalid email address"),
    password: z.string().min(1, "password is required"),
    fcmToken: z.string().optional(),
});

export const verifyToLoginSchema = z.object({
    email: z.email("Invalid email address"),
    code: z.string().trim().min(1, "code is required"),
    fcmToken: z.string().optional(),
});

export const enable2StepSchema = z.object({
    email: z.email("Invalid email address"),
    code: z.string().trim().min(1, "code is required"),
});

export const googleLoginSchema = z.object({
    idToken: z.string().min(1, "idToken is required"),
    fcmToken: z.string().optional(),
});

export const refreshTokenSchema = z.object({
    refreshToken: z.string().min(1).optional(),
});

export const logoutSchema = z.object({
    refreshToken: z.string().optional(),
    fcmToken: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
    email: z.email("Invalid email address"),
});

export const resetPasswordSchema = z.object({
    email: z.email("Invalid email address"),
    code: z.string().trim().min(1, "code is required"),
    newPassword: z.string().min(6, "newPassword must be at least 6 characters"),
});
