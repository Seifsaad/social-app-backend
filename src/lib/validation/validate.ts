import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import { AppError } from "../error/error";

interface ValidationSchemas {
    body?: ZodType;
    query?: ZodType;
    params?: ZodType;
}

export function validate(schemas: ValidationSchemas) {
    return (req: Request, res: Response, next: NextFunction) => {
        const errors: string[] = [];

        if (schemas.body) {
            const result = schemas.body.safeParse(req.body ?? {});
            if (!result.success) {
                errors.push(...result.error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`));
            } else {
                req.body = result.data;
            }
        }

        if (schemas.params) {
            const result = schemas.params.safeParse(req.params);
            if (!result.success) {
                errors.push(...result.error.issues.map((i) => `${i.path.join(".") || "params"}: ${i.message}`));
            } else {
                Object.assign(req.params, result.data);
            }
        }

        if (schemas.query) {
            const result = schemas.query.safeParse(req.query);
            if (!result.success) {
                errors.push(...result.error.issues.map((i) => `${i.path.join(".") || "query"}: ${i.message}`));
            } else {
                Object.assign(req.query, result.data);
            }
        }

        if (errors.length > 0) {
            return next(new AppError(errors.join(", "), 400));
        }

        next();
    };
}
