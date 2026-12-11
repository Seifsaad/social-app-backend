import {Router} from "express";
import {authGuard} from "../../lib/auth/authGuard";
import container from "../../lib/di/container";
import {TOKENS} from "../../lib/di/tokens";
import {multerUploadSingle} from "../../lib/media/multer";
import {validate} from "../../lib/validation/validate";
import {PostController} from "./controller/post.controller";
import {
    createPostSchema,
    getPostsQuerySchema,
    postIdParamsSchema,
    updatePostSchema,
} from "./post.validation";

export const postRouter = Router();

const postController = container.resolve<PostController>(TOKENS.PostController);

postRouter.use(authGuard);

postRouter.post("/", multerUploadSingle("attachment"), validate({body: createPostSchema}), postController.createPost);
postRouter.get("/", validate({query: getPostsQuerySchema}), postController.getPosts);
postRouter.get("/:id", validate({params: postIdParamsSchema}), postController.getPostById);
postRouter.patch("/:id", multerUploadSingle("attachment"), validate({params: postIdParamsSchema, body: updatePostSchema}), postController.updatePost);
postRouter.delete("/:id", validate({params: postIdParamsSchema}), postController.deletePost);
