import {AppError} from "../../lib/error/error";

export const postNotFound = new AppError("Post not found", 404);
export const postForbidden = new AppError("You are not allowed to modify this post", 403);
export const postContentRequired = new AppError("Post content is required", 400);
export const postUpdateEmpty = new AppError("Provide content or attachment to update", 400);
