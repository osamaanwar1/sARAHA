import {confirmEmail, login, loginWithTheGoogle, refreshTokenf, resendConfirmOtp, signup} from "./auth.service.js";
import {response} from "../../common/utils/response.js";
import {createLoginCredentials, generateToken} from "../../common/security/token.js";
import {z} from "zod";
import {uploadFile} from "../../common/mullter/multer.js";

export async function signupC(req, res) {
    const user =await signup(req.body)
   response({res,status:200,data:user,message:"signup successfully"})
}
export async function loginC(req, res) {
    const credentials =await login(req.body)
    response({res,status:200,data:credentials,message:"login successfully"})
}
export async function rotate(req, res) {
    let {accessToken,refreshToken}=refreshTokenf(req.user,req.payload)
    response({res,status:200,data:{accessToken,refreshToken},message:"refresh done successfully"})
}
export async function profileC(req, res) {
    response({
        res,
        status: 200,
        data: req.user,
        message: 'Profile fetched successfully'
    });
}
export async function loginWithGoogle(req,res,next) {
    let data = await loginWithTheGoogle(req.body)
    response({res,status:200,data:data,message:"login successfully"})

}

    export function validationfn(dto, source = "body") {
        return (req, res, next) => {
            const { success, data, error } = z.safeParse(dto, req[source]);

            if (!success) {
                const { fieldErrors, formErrors } = z.flattenError(error);

                return response({
                    res,
                    status: 400,
                    data: { fieldErrors, formErrors },
                    message: "Validation failed",
                });
            }

            req[source] = data;
            next();
        };
    }
export async function verifyOtpC(req,res,next){ await confirmEmail(req.body.email,req.body.otp)
response({res,status:200,data:null,message:"verifyOtp successfully"})}
export async function resendConfirmOtpC(req,res,next){
    await resendConfirmOtp(req.body.email)
    response({res,status:200,data:null,message:"resendConfirm ok"})
}
export async function uploadProfilePhotoC(req, res) {
    const file = req.file
    response({res, status: 200, data: {
            url: `/uploads/${file.filename}`,
            filename: file.filename, mimetype: file.mimetype, size: file.size
        }, message: "uploadProfilePhoto successfully"})
}