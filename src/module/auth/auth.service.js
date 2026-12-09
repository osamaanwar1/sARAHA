
import configService from "../../config/config.service.js";

import{USER} from "../../database/repo/user.repo.js";

import {
    verifyGoogleToken
} from "../../common/utils/google.js";

import {
    encrypt
} from "../../common/security/encription.js";

import {
    generateHash,
    compareHash
} from "../../common/security/hash.js";

import {
    createLoginCredentials,
    generateToken
} from "../../common/security/token.js";

import * as exception from "../../common/utils/exception.js";

import * as theRole from "../../common/enum/RoleEnum.js";

import { tokenType } from "../../common/enum/tokentype.js";

import { providerEnum } from "../../common/enum/ProviderEnum.js";
import {role} from "../../common/enum/RoleEnum.js";
import {sendEmail} from "../../common/utils/sendEmail.js";
import {createOtp, releaseCooldown,  verifyOtp} from "../../common/security/otp.service.js";

const User = USER.repo


export async function signup(data) {
    console.log("gender:", data.gender, typeof data.gender, Object.keys(data));
    const { password, phone, firstName, lastName,gender } = data;
    const email = data.email.trim().toLowerCase();

    const emailExists = await User.findOne({ filter: { email } });

    if (emailExists) {
         exception.ConflictException("Email already exists");
    }

    const user = await User.create({
        data: {
            firstName,
            lastName,
            email,gender,
            password: await generateHash({ plainText: password }),
            phone: phone ? encrypt(phone) : undefined,
            role: theRole.role.USER,
            provider: providerEnum.system
        }
    });

    try {
        const code  = await createOtp(user.email);
        await sendEmail(user.email, 'otp', `Your OTP is ${code}`);
    } catch (err) {
        console.error("OTP send failed:", err);
        // اليوزر اتسجل، ممكن يطلب إعادة إرسال الكود
    }
    console.log("data:", data);

    const { password: _pw, ...safeData } = user.toObject();
    return safeData;
}

export async function login(data) {

    const { email, password } = data;

    const user = await User.findOne({
        filter: { email }
    });

    if (
        !user ||
        !user.password ||
        !(await compareHash({
            plainText: password,
            hashed: user.password
        }))
    ) {
        exception.UnauthorizedException("Invalid email or password");
    }

    return createLoginCredentials(user);
}


export function refreshTokenf(user, payload) {

    const accessIat = payload.iat * 1000;

    const accessExpIn =
        Number(configService.ACCESS_EXPIRES_IN) * 1000;

    const accessExpAt = accessIat + accessExpIn;

    if (Date.now() < accessExpAt) {
        exception.ConflictException("Access token still valid");
    }

    const tokenPayload = {
        sub: String(user._id)
    };

    const accessToken = generateToken({
        payload: tokenPayload,
        role: user.role,
        type: tokenType.ACCESS
    });

    const refreshToken = generateToken({
        payload: tokenPayload,
        role: user.role,
        type: tokenType.REFRESH
    });

    return {
        accessToken,
        refreshToken
    };
}

export async function loginWithTheGoogle(data) {

const  idToken= data.idToken
    console.log("2- ID Token exists:", !!idToken);
    console.log("3- Google Client ID exists:", !!process.env.GOOGLE_CLIENT_ID);
    const payload = await verifyGoogleToken(idToken)

    console.log("4- Google payload verified:", !!payload);
    console.log("5- Email:", payload?.email);

    if(!payload||!payload.email_verified||!payload.email){
        exception.NotFoundException('something missing')
    }
    let user = await User.findOne({filter:{email:payload.email,provider:providerEnum.google}});
    if(user){
        return createLoginCredentials(user);
    }
    user =await User.findOne({filter:{email:payload.email,provider:providerEnum.systm}});
    if (user) {
        user = await User.findOneAndUpdate({
            filter: { _id: user._id },
            updates: {
                provider: providerEnum.google,
                image: payload.picture
            },
            options: { new: true }
        });

        return createLoginCredentials(user);
    }


        const firstName =
            payload.given_name ||
            payload.name?.split(" ")[0] ||
            "Google";

        const lastName =
            payload.family_name ||
            payload.name?.split(" ").slice(1).join(" ") ||
            undefined;
    user = await USER.create({
        data: {
            firstName,
            lastName,
            email: payload.email,
            image: payload.picture,
            provider: providerEnum.google,
            role: role.USER
        }
    });
    console.log("6- User created:", user._id);
        return createLoginCredentials(user);}


export async function confirmEmail( email, otp  ) {
    if (!email || !otp)  exception.BadRequestException("Email and otp are required");
    const normalized = String(email).trim().toLowerCase();

    await verifyOtp(normalized, otp);
    await User.updateOne({
        filter: { email: normalized },
        updates: { isVerified: true }
    });

    return { message: "Email verified successfully" };

}
export async function resendConfirmOtp(email) {
    const normalized = String(email).trim().toLowerCase();

    const needsCode = await User.findOne({ filter: { email: normalized, isVerified: false } });
    if (needsCode) {
        const code = await resendOtp(normalized);   // من غير { }
        sendEmail(normalized, "confirm-email", `Your OTP is ${code}`).catch(async (err) => {
            console.error("Email failed:", err.message);
            await releaseCooldown(normalized).catch(console.error);
        });
    }

    return { retryAfter: 60 };
}