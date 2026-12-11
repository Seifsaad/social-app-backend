import {Router} from "express";
import {AuthController} from "./controller/auth.controller";
import {authGuard} from "../../lib/auth/authGuard";
import container from "../../lib/di/container";
import {TOKENS} from "../../lib/di/tokens";
import {validate} from "../../lib/validation/validate";
import {
    enable2StepSchema,
    forgotPasswordSchema,
    googleLoginSchema,
    loginSchema,
    logoutSchema,
    refreshTokenSchema,
    registerSchema,
    resetPasswordSchema,
    sendOtpSchema,
    verifyAccountSchema,
    verifyToLoginSchema,
} from "./auth.validation";

export const authRouter = Router();

const authController = container.resolve<AuthController>(TOKENS.AuthController);

authRouter.post('/register', validate({body: registerSchema}), authController.register);
authRouter.post('/send-otp', validate({body: sendOtpSchema}), authController.sendOtp);
authRouter.patch('/verify-account', validate({body: verifyAccountSchema}), authController.verifyAccount);
authRouter.post('/login', validate({body: loginSchema}), authController.login);
authRouter.post('/verify-to-login', validate({body: verifyToLoginSchema}), authController.verifyToLogin);
authRouter.patch('/enable-2step', authGuard, validate({body: enable2StepSchema}), authController.enable2StepVerification);
authRouter.post('/google', validate({body: googleLoginSchema}), authController.loginWithGoogle);
authRouter.post('/refresh-token', validate({body: refreshTokenSchema}), authController.refreshToken);
authRouter.post('/logout', authGuard, validate({body: logoutSchema}), authController.logout);
authRouter.post('/forgot-password', validate({body: forgotPasswordSchema}), authController.forgotPassword);
authRouter.patch('/reset-password', validate({body: resetPasswordSchema}), authController.resetPassword);
