import {ICloudProvider} from "../../../pkg/cloud/cloud.interface";
import userRepository, {UserRepository} from "../repository/user.repository";
import * as fs from "node:fs";
import {AppError} from "../../../lib/error/error";
import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/di/tokens";

@injectable()
export class UserService{
    constructor(@inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
                @inject(TOKENS.S3CloudProvider) private readonly cloudProvider:ICloudProvider) {
    }
    // private readonly cloudProvider :ICloudProvider = s3CloudProvider;
    // private readonly userRepository = userRepository

    uploadProfilePicture= async (file: Express.Multer.File,userId:string)=>{
        file.buffer = fs.readFileSync(file.path);
        const key = await this.cloudProvider.uploadFile(file,`users/${userId}`);
        await this.userRepository.update({_id:userId},{profilePicturePath:key});
    }

    generatePresignedUrl= async (file: Partial<Express.Multer.File>, userId:string)=>{
        return await this.cloudProvider.generatePresignedUrl(file,`users/${userId}`);
    }

    deleteProfilePic= async (userId:string)=>{
        const user = await userRepository.getOne({_id:userId});
        if (!user?.profilePicturePath){
            throw new AppError('Profile Pic not found',404);
        }
        await this.cloudProvider.deleteFile(user?.profilePicturePath);
        await this.userRepository.update({_id:userId},{$unset:{profilePicturePath:''}});
    }
}

