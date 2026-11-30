import {Router} from "express";
import {AuthController} from "./controller/auth.controller";
import container from "../../lib/di/container";
import {TOKENS} from "../../lib/di/tokens";

export const authRouter = Router();

const authController  = container.resolve<AuthController>(TOKENS.AuthController);
authRouter.post('/register',authController.register);
authRouter.post('/send-otp',authController.sendOtp);
authRouter.patch('/verify-account',authController.verifyAccount)
