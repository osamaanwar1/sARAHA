import { randomInt, createHmac, timingSafeEqual } from 'node:crypto';
import * as config from "../../config/config.service.js";
import {setNX, tx, incWithTTL, get, del, ttl} from '../../database/cache.js'
import * as exception from "../utils/exception.js"
const TTL=300
const COOLDOWN = 60;
const MAX_TRIES = 5;
const MAX_RESENDS = 5;
const RESEND_WINDOW = 3600;
const keys=(email,purpose)=>({
    otp:`otp:${email}:${purpose}`,
    tries:`otp:${email}:${purpose}:tries`,
    wait:`otp:${email}:wait:${purpose}:wait`,
    resends: `otp:${purpose}:${email}:resends`,
})
const hashedOtp=(otp)=>
    createHmac('sha256',config.default.OTP_SECRET).update(otp).digest('hex')
export const createOtp=async (email,purpose='confirm-email',ttl=TTL,cooldown=COOLDOWN)=>{
    const k=keys(email,purpose);
    const allowed = await setNX(k.wait,'1',cooldown)
    if (!allowed) {
      exception.TooManyRequestsException("Wait before requesting a new code")
    }
    const otp = randomInt(100000, 1000000).toString();
    await tx([
        ['set',k.otp,hashedOtp(otp),'EX',ttl],
        ['del',k.tries],
    ])
    return otp
}
export async function verifyOtp(email, otp, purpose = 'confirm-email', ttl = TTL) {
    const k = keys(email, purpose)

    const tries = await incWithTTL(k.tries, ttl)
    if (tries > MAX_TRIES) {
        exception.TooManyRequestsException("Too many attempts")
    }

    const stored = await get(k.otp)
    if (!stored) {
         exception.NotFoundException("OTP not found or expired")
    }

    const a = Buffer.from(stored)
    const b = Buffer.from(hashedOtp(String(otp)))
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
         exception.BadRequestException("Invalid or expired code")
    }

    if ((await del(k.otp)) !== 1) {
         exception.BadRequestException("Code already used")
    }
    await del(k.tries)
}
export async function releaseCooldown(email,purpose='confirm-email'){
    del(keys(email,purpose).wait)
}