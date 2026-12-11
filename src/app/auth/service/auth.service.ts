import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import {inject, injectable} from "tsyringe";
import {
    Enable2StepVerificationDto,
    ForgotPasswordDto,
    GoogleLoginDto,
    LoginDto,
    LogoutDto,
    RegisterDto,
    ResetPasswordDto,
    SendOtpDto,
    VerifyAccountDto,
    VerifyToLoginDto,
} from "../dto/dto";
import {Provider} from "../enum/enum";
import {
    googleAuthFailed,
    invalidCode,
    invalidPassword,
    invalidRefreshToken,
    otpExpired,
    tooManyAttempts,
} from "../errors";
import {AuthRepository} from "../repository/auth.repository";
import {comparePassword, hashedPassword} from "../utils/hash";
import {generateAccessToken, generateRefreshToken} from "../utils/token";
import {userAlreadyExist, userAlreadyVerified, userNotExist, userNotVerified} from "../../user/errors";
import {userDocument} from "../../user/model/user.model";
import {env} from "../../../lib/config/env";
import {TOKENS} from "../../../lib/di/tokens";
import {TUserPayload} from "../../../lib/interface/userPayload.interface";
import {verifyGoogleToken} from "../../../lib/utils/google-auth";
import {generateOtpCode} from "../../../lib/utils/otp";
import {ICacheProvider} from "../../../pkg/cache/cache.interface";
import {INotificationProvider} from "../../../pkg/notification/notification.interface";
import {toSeconds} from "../../../pkg/utils/time";

@injectable()
export class AuthService {
    private readonly sendOtpKey = 'otp:';
    private readonly resetPasswordKey = 'reset-pwd:';

    constructor(
        @inject(TOKENS.MailjetProvider) private readonly mailProvider: INotificationProvider,
        @inject(TOKENS.AuthRepository) private readonly authRepository: AuthRepository,
        @inject(TOKENS.CacheProvider) private readonly cacheProvider: ICacheProvider,
    ) {}

    private sanitizeUser(user: userDocument | null) {
        if (!user) return null;
        const { password: _password, ...safeUser } = user.toObject();
        return safeUser;
    }

    private async cacheAndSendOtp(
        user: userDocument,
        email: string,
        subject: string,
        messagePrefix: string,
        keyPrefix = this.sendOtpKey,
    ) {
        const code = generateOtpCode();
        await this.cacheProvider.set(`${keyPrefix}${user._id.toString()}`, code, toSeconds(3, 'minutes'));
        await this.mailProvider.send(email, subject, `<h3>${messagePrefix} ${code}</h3>`);
    }

    private async verifyUserOtp(
        email: string,
        code: string,
        preCheck?: (user: userDocument) => void,
        keyPrefix = this.sendOtpKey,
    ) {
        const user = await this.authRepository.findActiveByEmail(email);
        if (!user) throw userNotExist;
        preCheck?.(user);
        const cacheKey = `${keyPrefix}${user._id.toString()}`;
        const cacheCode = await this.cacheProvider.get(cacheKey);
        if (!cacheCode) throw otpExpired;
        if (cacheCode !== code) throw invalidCode;
        return { user, cacheKey };
    }

    private async registerFcmToken(userId: string, fcmToken?: string) {
        const trimmed = fcmToken?.trim();
        if (!trimmed) return;
        await this.authRepository.addFcmToken(userId, trimmed);
    }

    private async issueTokens(user: userDocument) {
        const jti = crypto.randomUUID();
        const accessToken = generateAccessToken({ id: user._id, name: user.userName });
        const refreshToken = generateRefreshToken({ jti, id: user._id, name: user.userName });
        await this.cacheProvider.set(`refreshToken:${jti}`, jti, toSeconds(7, 'days'));
        return { accessToken, refreshToken };
    }

    register = async (registerDto: RegisterDto) => {
        const userExist = await this.authRepository.findActiveByEmail(registerDto.email);
        if (userExist) throw userAlreadyExist;
        const passwordHash = await hashedPassword(registerDto.password);
        const createdUser = await this.authRepository.create({
            ...registerDto,
            password: passwordHash,
        });
        await this.cacheAndSendOtp(
            createdUser,
            registerDto.email,
            'Verification Code',
            'Your verification code is',
        );
        return this.sanitizeUser(createdUser);
    }

    verifyAccount = async (verifyAccountDto: VerifyAccountDto) => {
        const { cacheKey } = await this.verifyUserOtp(
            verifyAccountDto.email,
            verifyAccountDto.code,
            (user) => {
                if (user.isVerified === true) throw userAlreadyVerified;
            },
        );
        const updatedUser = await this.authRepository.markVerified(verifyAccountDto.email);
        await this.cacheProvider.del(cacheKey);
        return this.sanitizeUser(updatedUser);
    }

    enable2stepVerification = async (enable2StepDto: Enable2StepVerificationDto) => {
        const { user, cacheKey } = await this.verifyUserOtp(enable2StepDto.email, enable2StepDto.code);
        const updatedUser = await this.authRepository.enableTwoStep(user.email);
        await this.cacheProvider.del(cacheKey);
        return this.sanitizeUser(updatedUser);
    }

    verifyToLogin = async (verifyToLoginDto: VerifyToLoginDto) => {
        const { user, cacheKey } = await this.verifyUserOtp(verifyToLoginDto.email, verifyToLoginDto.code);
        await this.registerFcmToken(user._id.toString(), verifyToLoginDto.fcmToken);
        const tokens = await this.issueTokens(user);
        await this.cacheProvider.del(cacheKey);
        return tokens;
    }

    login = async (loginDto: LoginDto) => {
        const triesKey = `login-tries:${loginDto.email}:login`;
        const cachedTries = await this.cacheProvider.get(triesKey);
        if (cachedTries === "0") throw tooManyAttempts;

        const user = await this.authRepository.findActiveByEmail(loginDto.email);
        if (!user) throw userNotExist;
        if (!user.isVerified) throw userNotVerified;

        const match = await comparePassword(loginDto.password, user.password);
        if (!match) {
            const cachedTTL = await this.cacheProvider.ttl(triesKey);
            const remaining = cachedTries ?? '4';
            const ttl = cachedTTL <= 0 ? toSeconds(3, 'minutes') : cachedTTL;
            await this.cacheProvider.set(triesKey, String(Math.max(0, Number(remaining) - 1)), ttl);
            throw invalidPassword;
        }
        await this.cacheProvider.del(triesKey);

        if (user.twoStepsVerification === true) {
            await this.cacheAndSendOtp(
                user,
                user.email,
                '2-Step Verification Code',
                'Your OTP to login is',
            );
            return { twoStepRequired: true as const };
        }

        await this.registerFcmToken(user._id.toString(), loginDto.fcmToken);
        const tokens = await this.issueTokens(user);
        return { twoStepRequired: false as const, ...tokens };
    }

    sendOtp = async (sendOtpDto: SendOtpDto) => {
        const user = await this.authRepository.findActiveByEmail(sendOtpDto.email);
        if (!user) throw userNotExist;
        await this.cacheAndSendOtp(user, sendOtpDto.email, 'New OTP', 'Your new OTP is');
    }

    loginWithGoogle = async (googleLoginDto: GoogleLoginDto) => {
        const payload = await verifyGoogleToken(googleLoginDto.idToken);
        if (!payload?.email) throw googleAuthFailed;

        let user = await this.authRepository.findActiveByEmail(payload.email);
        if (!user) {
            user = await this.authRepository.create({
                userName: payload.name ?? payload.email.split('@')[0],
                email: payload.email,
                provider: Provider.GOOGLE,
                isVerified: true,
            });
        }

        await this.registerFcmToken(user._id.toString(), googleLoginDto.fcmToken);
        return this.issueTokens(user);
    }

    refreshTokenFn = async (token: string) => {
        let payload: TUserPayload;
        try {
            payload = jwt.verify(token, env.jwt.refreshSecret) as TUserPayload;
        } catch {
            throw invalidRefreshToken;
        }

        if (!payload.jti || !payload.id) throw invalidRefreshToken;

        const refreshKey = `refreshToken:${payload.jti}`;
        const storedJti = await this.cacheProvider.get(refreshKey);
        if (!storedJti) throw invalidRefreshToken;

        const user = await this.authRepository.findActiveById(String(payload.id));
        if (!user) throw userNotExist;

        await this.cacheProvider.del(refreshKey);
        return this.issueTokens(user);
    }

    logout = async (userId?: string, logoutDto?: LogoutDto) => {
        const trimmedFcm = logoutDto?.fcmToken?.trim();
        if (userId && trimmedFcm) {
            await this.authRepository.removeFcmToken(userId, trimmedFcm);
        }

        if (!logoutDto?.refreshToken) return;
        try {
            const payload = jwt.verify(logoutDto.refreshToken, env.jwt.refreshSecret) as TUserPayload;
            if (payload.jti) {
                await this.cacheProvider.del(`refreshToken:${payload.jti}`);
            }
        } catch {
            // Ignore expired/invalid refresh tokens on logout; cookies will still be cleared
        }
    }

    forgotPassword = async (forgotPasswordDto: ForgotPasswordDto) => {
        const user = await this.authRepository.findActiveByEmail(forgotPasswordDto.email);
        if (!user) throw userNotExist;
        await this.cacheAndSendOtp(
            user,
            user.email,
            'Password Reset OTP',
            'Your password reset OTP is',
            this.resetPasswordKey,
        );
    }

    resetPassword = async (resetPasswordDto: ResetPasswordDto) => {
        const { user, cacheKey } = await this.verifyUserOtp(
            resetPasswordDto.email,
            resetPasswordDto.code,
            undefined,
            this.resetPasswordKey,
        );
        const newHashedPassword = await hashedPassword(resetPasswordDto.newPassword);
        await this.authRepository.updatePassword(user.email, newHashedPassword);
        await this.cacheProvider.del(cacheKey);
    }
}
