import {NextFunction, Request, Response} from "express";
import {inject, injectable} from "tsyringe";
import {AuthService} from "../service/auth.service";
import {clearCookies, setCookies} from "../utils/token";
import {TOKENS} from "../../../lib/di/tokens";
import {AppError} from "../../../lib/error/error";

@injectable()
export class AuthController {
    constructor(@inject(TOKENS.AuthService) private readonly authService: AuthService) {}

    register = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { userName, email, password } = req.body ?? {};
            if (!userName || !email || !password) {
                throw new AppError('userName, notification and password are required', 400);
            }
            const user = await this.authService.register(req.body);
            res.status(201).json({ message: 'user created successfully', success: true, data: user });
        } catch (error) {
            next(error);
        }
    }

    sendOtp = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email } = req.body ?? {};
            if (!email) throw new AppError('notification is required', 400);
            await this.authService.sendOtp({ email });
            res.status(200).json({ message: 'user otp sent successfully', success: true });
        } catch (error) {
            next(error);
        }
    }

    verifyAccount = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email, code } = req.body ?? {};
            if (!email || !code) throw new AppError('notification and code are required', 400);
            const user = await this.authService.verifyAccount({ email, code });
            res.status(200).json({ message: 'user verification success', success: true, data: user });
        } catch (error) {
            next(error);
        }
    }

    login = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email, password, fcmToken } = req.body ?? {};
            if (!email || !password) throw new AppError('email and password are required', 400);
            const result = await this.authService.login({ email, password, fcmToken });

            if (result.twoStepRequired) {
                res.status(200).json({
                    message: '2-step verification OTP sent to your email',
                    success: true,
                    data: { twoStepRequired: true },
                });
                return;
            }

            setCookies(res, result.accessToken, result.refreshToken);
            res.status(200).json({
                message: 'user logged in successfully',
                success: true,
                data: { accessToken: result.accessToken, refreshToken: result.refreshToken },
            });
        } catch (error) {
            next(error);
        }
    }

    verifyToLogin = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email, code, fcmToken } = req.body ?? {};
            if (!email || !code) throw new AppError('email and code are required', 400);
            const tokens = await this.authService.verifyToLogin({ email, code, fcmToken });
            setCookies(res, tokens.accessToken, tokens.refreshToken);
            res.status(200).json({
                message: 'user logged in successfully',
                success: true,
                data: tokens,
            });
        } catch (error) {
            next(error);
        }
    }

    enable2StepVerification = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email, code } = req.body ?? {};
            if (!email || !code) throw new AppError('notification and code are required', 400);
            const user = await this.authService.enable2stepVerification({ email, code });
            res.status(200).json({
                message: '2-step verification enabled successfully',
                success: true,
                data: user,
            });
        } catch (error) {
            next(error);
        }
    }

    loginWithGoogle = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { idToken, fcmToken } = req.body ?? {};
            if (!idToken) throw new AppError('idToken is required', 400);
            const tokens = await this.authService.loginWithGoogle({ idToken, fcmToken });
            setCookies(res, tokens.accessToken, tokens.refreshToken);
            res.status(200).json({
                message: 'google login successful',
                success: true,
                data: tokens,
            });
        } catch (error) {
            next(error);
        }
    }

    refreshToken = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const token = req.cookies?.refresh_token || req.body?.refreshToken;
            if (!token) throw new AppError('refresh token is required', 401);
            const tokens = await this.authService.refreshTokenFn(token);
            setCookies(res, tokens.accessToken, tokens.refreshToken);
            res.status(200).json({
                message: 'token refreshed successfully',
                success: true,
                data: tokens,
            });
        } catch (error) {
            next(error);
        }
    }

    logout = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const token = req.cookies?.refresh_token || req.body?.refreshToken;
            const { fcmToken } = req.body ?? {};
            const userId = req.user?.id ? String(req.user.id) : undefined;
            await this.authService.logout(userId, { refreshToken: token, fcmToken });
            clearCookies(res);
            res.status(200).json({ message: 'logged out successfully', success: true });
        } catch (error) {
            next(error);
        }
    }

    forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email } = req.body ?? {};
            if (!email) throw new AppError('notification is required', 400);
            await this.authService.forgotPassword({ email });
            res.status(200).json({ message: 'password reset otp sent successfully', success: true });
        } catch (error) {
            next(error);
        }
    }

    resetPassword = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email, code, newPassword } = req.body ?? {};
            if (!email || !code || !newPassword) {
                throw new AppError('notification, code and newPassword are required', 400);
            }
            await this.authService.resetPassword({ email, code, newPassword });
            res.status(200).json({ message: 'password reset successfully', success: true });
        } catch (error) {
            next(error);
        }
    }
}
