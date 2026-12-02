import {NextFunction, Request, Response} from "express";
import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/di/tokens";
import {AppError} from "../../../lib/error/error";
import {PostService} from "../service/post.service";

@injectable()
export class PostController {
    constructor(@inject(TOKENS.PostService) private readonly postService: PostService) {}

    private getAuthUserId(req: Request): string {
        const userId =
            req.user?.id ??
            (req.user as {_id?: string} | undefined)?._id ??
            req.user?.sub;
        if (!userId) {
            throw new AppError("Unauthorized", 401);
        }
        return String(userId);
    }

    createPost = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = this.getAuthUserId(req);
            const {content} = req.body ?? {};
            const post = await this.postService.createPost({
                userId,
                content,
                file: req.file,
            });
            res.status(201).json({
                message: "Post created successfully",
                success: true,
                data: post,
            });
        } catch (error) {
            next(error);
        }
    };

    getPosts = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 10;
            const userId =
                typeof req.query.userId === "string" ? req.query.userId : undefined;

            const result = await this.postService.getPosts({page, limit, userId});
            res.json({
                message: "OK",
                success: true,
                data: result,
            });
        } catch (error) {
            next(error);
        }
    };

    getPostById = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const postId = String(req.params.id);
            const post = await this.postService.getPostById(postId);
            res.json({
                message: "OK",
                success: true,
                data: post,
            });
        } catch (error) {
            next(error);
        }
    };

    updatePost = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = this.getAuthUserId(req);
            const postId = String(req.params.id);
            const {content} = req.body ?? {};
            const post = await this.postService.updatePost({
                postId,
                userId,
                content,
                file: req.file,
            });
            res.json({
                message: "Post updated successfully",
                success: true,
                data: post,
            });
        } catch (error) {
            next(error);
        }
    };

    deletePost = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = this.getAuthUserId(req);
            const postId = String(req.params.id);
            await this.postService.deletePost(postId, userId);
            res.json({
                message: "Post deleted successfully",
                success: true,
            });
        } catch (error) {
            next(error);
        }
    };
}
