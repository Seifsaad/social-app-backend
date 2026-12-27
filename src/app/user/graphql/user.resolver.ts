import container from "../../../lib/di/container";
import {UserRepository} from "../repository/user.repository";
import {TOKENS} from "../../../lib/di/tokens";
import {AppError} from "../../../lib/error/error";
import {userNotExist} from "../errors";

const userRepository = container.resolve<UserRepository>(TOKENS.UserRepository);
export const userResolver = async function (parent: any, args: { id: string }) {
    const userId = args.id;
    const user = await userRepository.getOne({_id: userId});
    if (!user) throw userNotExist;
    return user;
}