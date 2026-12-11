import {injectable} from "tsyringe";
import {AbstractRepository} from "../../../lib/db/abstract.repository";
import {IUser} from "../../user/interface/user.interface";
import {User, userDocument} from "../../user/model/user.model";

@injectable()
export class AuthRepository extends AbstractRepository<IUser> {
    constructor() {
        super(User);
    }

    async findActiveByEmail(email: string): Promise<userDocument | null> {
        return User.findOne({ email, isDeleted: { $ne: true } });
    }

    async findActiveById(userId: string): Promise<userDocument | null> {
        return User.findOne({ _id: userId, isDeleted: { $ne: true } });
    }

    async markVerified(email: string): Promise<userDocument | null> {
        return this.update({ email }, { isVerified: true });
    }

    async enableTwoStep(email: string): Promise<userDocument | null> {
        return this.update({ email }, { twoStepsVerification: true });
    }

    async updatePassword(email: string, hashedPassword: string): Promise<userDocument | null> {
        return this.update({ email }, { password: hashedPassword });
    }

    async addFcmToken(userId: string, fcmToken: string): Promise<userDocument | null> {
        return this.update({ _id: userId }, { $addToSet: { FCMTokens: fcmToken } });
    }

    async removeFcmToken(userId: string, fcmToken: string): Promise<userDocument | null> {
        return this.update({ _id: userId }, { $pull: { FCMTokens: fcmToken } });
    }
}