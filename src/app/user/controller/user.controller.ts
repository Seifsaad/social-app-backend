import {NextFunction, Request, Response} from "express";
import {UserService} from "../service/user.service";
import {AppError} from "../../../lib/error/error";
import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/di/tokens";

@injectable()
export class UserController {
    constructor(@inject(TOKENS.UserService) private readonly userService: UserService) {
    }

    // private readonly userService = userService;

    uploadProfilePicture = async (req: Request, res: Response, next: NextFunction) => {
        try {
            // if (!req.user?.id) throw new AppError("Unauthorized", 401);
            if (!req.file) throw new AppError("File is required", 400);
            await this.userService.uploadProfilePicture(req.file as Express.Multer.File, '6add3588e7c285896ce7486e');
            res.json({message: "profile Picture uploaded successfully", success: true});
        } catch (error) {
            next(error);
        }
    }

    generatePresignedUrl = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const {fileName, contentType} = req.body ?? {};
            if (!fileName || !contentType) throw new AppError("fileName and contentType are required", 400);
            const url = await this.userService.generatePresignedUrl({
                originalname: fileName,
                mimetype: contentType,
            }, '6add3588e7c285896ce7486e');
            res.json({message: 'OK', success: true, data: {url}});
        } catch (error) {
            next(error);
        }
    }

    deleteProfilePic = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.userService.deleteProfilePic('6add3588e7c285896ce7486e');
            res.json({message: "profile Picture deleted successfully", success: true});
        } catch (error) {
            next(error);
        }
    }

    createFriendRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const {receiverId} = req.body ?? {};
            const userId =
                req.user?.id ??
                (req.user as {_id?: string} | undefined)?._id ??
                req.user?.sub;
            if (!userId) throw new AppError("Unauthorized", 401);
            await this.userService.createFriendRequest(String(userId), receiverId);
            res.json({message: "Friend request sent", success: true});
        }catch (error) {
            next(error);
        }
    }

}

