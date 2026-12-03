// src/middleware/validation.middleware.js
export const validation = (schema, source = "body") => {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            }));

            return res.status(400).json({
                message: "Validation error",
                errors,
            });
        }

        // البيانات بعد الـ transform (زي تحويل fullName لـ firstName/lastName)
        req[source] = result.data;
        next();
    };
};