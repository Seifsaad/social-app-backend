import {Types} from "mongoose";

export interface IFriendRequests {
    senderId: string |Types.ObjectId;
    receiverId: string |Types.ObjectId;
    createdAt?: Date;
}