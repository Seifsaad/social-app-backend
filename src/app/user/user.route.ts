import {Router} from "express";
import {multerUploadSingle} from "../../lib/media/multer";
import {UserController} from "./controller/user.controller";
import container from "../../lib/di/container";
import {TOKENS} from "../../lib/di/tokens";
import {validate} from "../../lib/validation/validate";
import {generatePresignedUrlSchema, friendRequestParamsSchema, blockUserSchema} from "./user.validation";
import {authGuard} from "../../lib/auth/authGuard";

export const userRouter = Router();

const userController = container.resolve<UserController>(TOKENS.UserController);
userRouter.post('/upload-profile-pic',multerUploadSingle( 'pp'),userController.uploadProfilePicture)
userRouter.delete('/delete-profile-pic',userController.deleteProfilePic)
userRouter.post('/get-presigned-url', validate({body: generatePresignedUrlSchema}), userController.generatePresignedUrl)
userRouter.post('/create-friend-request',authGuard,userController.createFriendRequest)
userRouter.post('/accept-friend-request/:requestId',authGuard,validate({params: friendRequestParamsSchema}),userController.acceptRequest)
userRouter.post('/decline-friend-request/:requestId',authGuard,validate({params: friendRequestParamsSchema}),userController.declineRequest)
userRouter.post('/block-user',authGuard,validate({body: blockUserSchema}),userController.blockUser)
