import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/di/tokens";
import {PostService} from "../service/post.service";

@injectable()
export class PostController {
    constructor(@inject(TOKENS.PostService) private postService: PostService) {
    }
}