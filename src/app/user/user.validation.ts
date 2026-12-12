import { z } from "zod";

export const generatePresignedUrlSchema = z.object({
    fileName: z.string().trim().min(1, "fileName is required"),
    contentType: z.string().trim().min(1, "contentType is required"),
});
