import { z } from "zod";
import { gender } from "../../common/enum/genderEnum.js";

// login contract
export const loginDto = z.object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(8).max(40),
});

export const signupDto = z
    .object({
        email: z.string().trim().toLowerCase().email(),
        password: z.string().min(8).max(40),
        firstName: z.string().trim().min(2).optional(),
        fullName: z.string().trim().min(2).optional(),
        lastName: z.string().trim().min(2).optional(),
        phone: z.string().regex(/^[0-9]{10,15}$/, "number is not correct"),
        gender: z.nativeEnum(gender),
    })
    .strict()
    .refine((data) => Boolean(data.fullName || data.firstName), {
        message: "name is required",
        path: ["firstName"],
    })
    .transform(({ fullName, ...rest }) => {
        if (fullName) {
            const [first, ...last] = fullName.trim().split(/\s+/);
            rest.firstName = first;
            rest.lastName = last.join(" ") || undefined;
        }
        return rest;
    });
// auth.dto.js
export const resendOtpDto = z
    .object({
        email: z.string().trim().toLowerCase().email(),
    })
    .strict();
export const confirmEmailDto = z
    .object({
        email: z.string().trim().toLowerCase().email(),
        otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
    })
    .strict();
export const loginWithGoogleOtd = z
    .object({
        idToken: z.string().trim().min(10),
    })
    .strict();