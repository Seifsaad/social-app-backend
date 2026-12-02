import {QueryFilter} from "mongoose";
import {AbstractRepository} from "../../../lib/db/abstract.repository";
import {IPost} from "../interface/post.interface";
import {Post, postDocument} from "../model/post.model";

export class PostRepository extends AbstractRepository<IPost> {
    constructor() {
        super(Post);
    }

    async findActiveById(postId: string): Promise<postDocument | null> {
        return Post.findOne({_id: postId, isDeleted: false}).populate(
            "userId",
            "userName profilePicturePath"
        );
    }

    async findPaginatedFeed(
        page: number,
        limit: number,
        userId?: string
    ): Promise<{posts: postDocument[]; total: number}> {
        const filter: QueryFilter<IPost> = {isDeleted: false};
        if (userId) {
            filter.userId = userId;
        }

        const skip = (page - 1) * limit;

        const [posts, total] = await Promise.all([
            Post.find(filter)
                .sort({createdAt: -1})
                .skip(skip)
                .limit(limit)
                .populate("userId", "userName profilePicturePath"),
            Post.countDocuments(filter),
        ]);

        return {posts, total};
    }

    async softDelete(postId: string, userId: string): Promise<postDocument | null> {
        return this.update({_id: postId, userId, isDeleted: false}, {isDeleted: true});
    }
}

export default new PostRepository();
