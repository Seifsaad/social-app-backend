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

    private getUserId(req: Request): string {
        const userId =
            req.user?.id ??
            (req.user as {_id?: string} | undefined)?._id ??
            req.user?.sub;
        if (!userId) throw new AppError("Unauthorized", 401);
        return String(userId);
    }

    createFriendRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const {receiverId} = req.body ?? {};
            const userId = this.getUserId(req);
            const friendRequest = await this.userService.createFriendRequest(userId, receiverId);
            res.json({message: "Friend request sent", success: true, data:friendRequest});
        }catch (error) {
            next(error);
        }
    }

    acceptRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const {requestId} = req.params;
            const userId = this.getUserId(req);
            await this.userService.acceptRequest(userId, String(requestId));
            res.json({message: "accept request", success: true});
        }catch (error) {
            next(error);
        }
    }
    declineRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const {requestId} = req.params;
            const userId = this.getUserId(req);
            await this.userService.declineRequest(userId, String(requestId));
            res.json({message: "decline request", success: true});
        }catch (error) {
            next(error);
        }
    }
    blockUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const {blockedUserId} = req.body;
            const userId = this.getUserId(req);
            await this.userService.blockUser(userId, String(blockedUserId));
            res.json({message: "blocked successfully", success: true});
        }catch (error) {
            next(error);
        }
    }

}

