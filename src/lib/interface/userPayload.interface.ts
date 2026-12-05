import {JwtPayload} from "jsonwebtoken";
import {Types} from "mongoose";
import {IUser} from "../../app/user/interface/user.interface";

export type TUserPayload = JwtPayload & Partial<IUser> & {
    id?: Types.ObjectId | string;
    name?: string;
};