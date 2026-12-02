import * as fs from "node:fs";
import {Types} from "mongoose";
import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/di/tokens";
import {ICloudProvider} from "../../../pkg/cloud/cloud.interface";
import {
    postContentRequired,
    postForbidden,
    postNotFound,
    postUpdateEmpty,
} from "../errors";
import {
    ICreatePostInput,
    IPaginationQuery,
    IPost,
    IUpdatePostInput,
} from "../interface/post.interface";
import {PostRepository} from "../repository/post.repository";

@injectable()
export class PostService {
    constructor(
        @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
        @inject(TOKENS.S3CloudProvider) private readonly cloudProvider: ICloudProvider
    ) {}

    createPost = async ({userId, content, file}: ICreatePostInput) => {
        const trimmedContent = content?.trim();
        if (!trimmedContent) {
            throw postContentRequired;
        }

        let attachmentPath: string | undefined;
        if (file) {
            file.buffer = fs.readFileSync(file.path);
            attachmentPath = await this.cloudProvider.uploadFile(file, `posts/${userId}`);
        }

        return this.postRepository.create({
            userId: new Types.ObjectId(userId),
            content: trimmedContent,
            ...(attachmentPath ? {attachmentPath} : {}),
        });
    };

    getPosts = async ({page, limit, userId}: IPaginationQuery) => {
        const safePage = Math.max(1, page || 1);
        const safeLimit = Math.min(50, Math.max(1, limit || 10));

        const {posts, total} = await this.postRepository.findPaginatedFeed(
            safePage,
            safeLimit,
            userId
        );

        return {
            posts,
            pagination: {
                page: safePage,
                limit: safeLimit,
                total,
                totalPages: Math.ceil(total / safeLimit),
            },
        };
    };

    getPostById = async (postId: string) => {
        const post = await this.postRepository.findActiveById(postId);
        if (!post) {
            throw postNotFound;
        }
        return post;
    };

    updatePost = async ({postId, userId, content, file}: IUpdatePostInput) => {
        if (content === undefined && !file) {
            throw postUpdateEmpty;
        }

        const post = await this.postRepository.getOne({_id: postId, isDeleted: false});
        if (!post) {
            throw postNotFound;
        }
        if (post.userId.toString() !== userId) {
            throw postForbidden;
        }

        const updateData: Partial<IPost> = {};

        if (content !== undefined) {
            const trimmedContent = content.trim();
            if (!trimmedContent) {
                throw postContentRequired;
            }
            updateData.content = trimmedContent;
        }

        if (file) {
            file.buffer = fs.readFileSync(file.path);
            const newKey = await this.cloudProvider.uploadFile(file, `posts/${userId}`);
            if (post.attachmentPath) {
                await this.cloudProvider.deleteFile(post.attachmentPath);
            }
            updateData.attachmentPath = newKey;
        }

        return this.postRepository.update({_id: postId, isDeleted: false}, updateData);
    };

    deletePost = async (postId: string, userId: string) => {
        const post = await this.postRepository.getOne({_id: postId, isDeleted: false});
        if (!post) {
            throw postNotFound;
        }
        if (post.userId.toString() !== userId) {
            throw postForbidden;
        }

        // Soft-delete retains the S3 attachment per requirements.
        return this.postRepository.softDelete(postId, userId);
    };
}
