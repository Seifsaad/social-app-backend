import {Types} from "mongoose";

export interface IPost {
    userId: Types.ObjectId;
    content: string;
    attachmentPath?: string;
    commentCounts: number;
    reactionCounts: number;
    isDeleted: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface ICreatePostInput {
    userId: string;
    content: string;
    file?: Express.Multer.File;
}

export interface IUpdatePostInput {
    postId: string;
    userId: string;
    content?: string;
    file?: Express.Multer.File;
}

export interface IPaginationQuery {
    page: number;
    limit: number;
    userId?: string;
}
