import { z } from "zod";

export const generatePresignedUrlSchema = z.object({
    fileName: z.string().trim().min(1, "fileName is required"),
    contentType: z.string().trim().min(1, "contentType is required"),
});

export const friendRequestParamsSchema = z.object({
    requestId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid requestId"),
});

export const blockUserSchema = z.object({
    blockedUserId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid blockedUserId"),
});
