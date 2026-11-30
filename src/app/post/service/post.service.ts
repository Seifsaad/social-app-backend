import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/di/tokens";
import {PostRepository} from "../repository/post.repository";

@injectable()
export class PostService {
constructor(@inject(TOKENS.PostRepository) private readonly postRepository: PostRepository) {
}
}