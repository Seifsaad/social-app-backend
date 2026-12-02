import {Router} from "express";
import {authGuard} from "../../lib/auth/authGuard";
import container from "../../lib/di/container";
import {TOKENS} from "../../lib/di/tokens";
import {multerUploadSingle} from "../../lib/media/multer";
import {PostController} from "./controller/post.controller";

export const postRouter = Router();

const postController = container.resolve<PostController>(TOKENS.PostController);

postRouter.use(authGuard);

postRouter.post("/", multerUploadSingle("attachment"), postController.createPost);
postRouter.get("/", postController.getPosts);
postRouter.get("/:id", postController.getPostById);
postRouter.patch("/:id", multerUploadSingle("attachment"), postController.updatePost);
postRouter.delete("/:id", postController.deletePost);
