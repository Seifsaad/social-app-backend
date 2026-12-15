import {ICloudProvider} from "../../../pkg/cloud/cloud.interface";
import userRepository, {UserRepository} from "../repository/user.repository";
import * as fs from "node:fs";
import {AppError} from "../../../lib/error/error";
import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/di/tokens";
import {FriendRequestRepository} from "../repository/friend-request.repository";
import {FriendListRepository} from "../repository/friend-list.repository";
import {BlockListRepository} from "../repository/block-list.repository";
import {ICacheProvider} from "../../../pkg/cache/cache.interface";

@injectable()
export class UserService {
    constructor(@inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
                @inject(TOKENS.S3CloudProvider) private readonly cloudProvider: ICloudProvider,
                @inject(TOKENS.FriendRequestRepository) private readonly friendRequestRepository: FriendRequestRepository,
                @inject(TOKENS.FriendListRepository) private readonly friendListRepository: FriendListRepository,
                @inject(TOKENS.BlockListRepository) private readonly blockListRepository: BlockListRepository,
                @inject(TOKENS.CacheProvider) private readonly cacheProvider:ICacheProvider,
    ) {
    }

    // private readonly cloudProvider :ICloudProvider = s3CloudProvider;
    // private readonly userRepository = userRepository

    uploadProfilePicture = async (file: Express.Multer.File, userId: string) => {
        file.buffer = fs.readFileSync(file.path);
        const key = await this.cloudProvider.uploadFile(file, `users/${userId}`);
        await this.userRepository.update({_id: userId}, {profilePicturePath: key});
    }

    generatePresignedUrl = async (file: Partial<Express.Multer.File>, userId: string) => {
        return await this.cloudProvider.generatePresignedUrl(file, `users/${userId}`);
    }

    deleteProfilePic = async (userId: string) => {
        const user = await userRepository.getOne({_id: userId});
        if (!user?.profilePicturePath) {
            throw new AppError('Profile Pic not found', 404);
        }
        await this.cloudProvider.deleteFile(user?.profilePicturePath);
        await this.userRepository.update({_id: userId}, {$unset: {profilePicturePath: ''}});
    }

    async createFriendRequest(userId: string, receiverId: string) {
        if (userId === receiverId) throw new AppError('cannot send friend requset to yourself',400)
        const key = `friends:${userId}`;
        const isFriend = await this.cacheProvider.sIsMember(key,receiverId);
        if(isFriend) throw new AppError('Already friends',400)

        const isBlocked = await this.blockListRepository.getOne({
            $or: [
                {userId: userId, blockedUserId: receiverId},
                {userId: receiverId, blockedUserId: userId}
            ]
        });
        if(isBlocked) throw new AppError('user is blocked', 403);
        const requestExist = await this.friendRequestRepository.getOne({
            $or:[
                {senderId:userId,receiverId:receiverId},
                {senderId:receiverId,receiverId:userId}
            ]
        });
        if (requestExist) throw new AppError('friendRequest is already exist', 403);

        await this.friendRequestRepository.create({
            senderId:userId,
            receiverId:receiverId,
        })

    }

    acceptRequest(){

    }

    declineRequest(){

    }

}

