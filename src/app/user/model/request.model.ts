import {model, Schema} from "mongoose";
import {IFriendRequests} from "../interface/request.interface";

const schema = new Schema<IFriendRequests>({
        senderId: {type: Schema.Types.ObjectId, ref: "User", required: true},
        receiverId: {type: Schema.Types.ObjectId, ref: "User", required: true},
    },
    {
        timestamps: {
            createdAt: true,
        }
    })

export const FriendRequest = model<IFriendRequests>('FriendRequest', schema);