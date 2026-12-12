import { z } from "zod";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

export const createPostSchema = z.object({
    content: z.string().trim().min(1, "content cannot be empty").optional(),
});

export const updatePostSchema = z.object({
    content: z.string().trim().min(1, "content cannot be empty").optional(),
});

export const postIdParamsSchema = z.object({
    id: objectIdSchema,
});

export const getPostsQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().optional(),
    userId: objectIdSchema.optional(),
});
