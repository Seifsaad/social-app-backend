import {HydratedDocument, model, Schema} from "mongoose";
import {IPost} from "../interface/post.interface";

export type postDocument = HydratedDocument<IPost>;

const schema = new Schema<IPost>(
    {
        content: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 2000,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        attachmentPath: {
            type: String,
        },
        commentCounts: {
            type: Number,
            default: 0,
        },
        reactionCounts: {
            type: Number,
            default: 0,
        },
        isDeleted: {
            type: Boolean,
            default: false,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

export const Post = model<IPost>("Post", schema);
