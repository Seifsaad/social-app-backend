import {model, Schema} from "mongoose";
import {IFriendList} from "../interface/friend-list.interface";

const schema = new Schema<IFriendList>({
        userId: {type: Schema.Types.ObjectId, ref: "User", required: true},
        friendId: {type: Schema.Types.ObjectId, ref: "User", required: true},
    },
    {
        timestamps: {
            createdAt: true,
        }
    })

schema.index({userId: 1, friendId: 1}, {unique: true});

export const FriendList = model<IFriendList>('FriendList', schema);