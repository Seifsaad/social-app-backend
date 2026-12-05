import {Router} from "express";
import {AuthController} from "./controller/auth.controller";
import {authGuard} from "../../lib/auth/authGuard";
import container from "../../lib/di/container";
import {TOKENS} from "../../lib/di/tokens";

export const authRouter = Router();

const authController = container.resolve<AuthController>(TOKENS.AuthController);

authRouter.post('/register', authController.register);
authRouter.post('/send-otp', authController.sendOtp);
authRouter.patch('/verify-account', authController.verifyAccount);
authRouter.post('/login', authController.login);
authRouter.post('/verify-to-login', authController.verifyToLogin);
authRouter.patch('/enable-2step', authGuard, authController.enable2StepVerification);
authRouter.post('/google', authController.loginWithGoogle);
authRouter.post('/refresh-token', authController.refreshToken);
authRouter.post('/logout', authGuard, authController.logout);
authRouter.post('/forgot-password', authController.forgotPassword);
authRouter.patch('/reset-password', authController.resetPassword);
