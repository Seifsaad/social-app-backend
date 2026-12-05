import {AppError} from "../../lib/error/error";

export const otpExpired = new AppError("OTP expired,please resend OTP",404)
export const invalidCode = new AppError("Invalid code",400)
export const invalidPassword = new AppError("Invalid password",403)
export const tooManyAttempts = new AppError("Too many login attempts, please try again later", 429)
export const invalidRefreshToken = new AppError("Invalid or expired refresh token", 401)
export const googleAuthFailed = new AppError("Google authentication failed", 400)
export const unauthorized = new AppError("Unauthorized", 401)