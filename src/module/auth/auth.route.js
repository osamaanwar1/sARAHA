import {Router} from "express"
import {asyncHandler} from "../../common/utils/asyncHandler.js";
import {
    loginC,
    loginWithGoogle,
    profileC,
    rotate,
    signupC,
    validationfn,
    resendConfirmOtpC,
    verifyOtpC, uploadProfilePhotoC
} from "./auth.controller.js";

import { resendOtpDto } from "./auth.dto.js";
import {authenticate} from "../../common/middleware/authorization.js";
import {tokenType} from "../../common/enum/tokentype.js";
import {authentication} from "../../common/middleware/authentication.js";
import {confirmEmailDto, signupDto} from "./auth.dto.js";
import {confirmEmail} from "./auth.service.js";
import {validateFile} from "../../common/middleware/validateFile.js";
import {uploadFile} from "../../common/mullter/multer.js";

export const router=Router()
// auth.route.js
console.log(
    router.stack
        .filter(layer => layer.route)
        .map(layer => ({
            path: layer.route.path,
            methods: layer.route.methods
        }))
);
// );
router.post(
    '/uploadProfilePhoto',
    uploadFile('pp'),
    validateFile,asyncHandler(uploadProfilePhotoC)
);
router.post('/signup',validationfn(signupDto), asyncHandler(signupC));
router.post('/login',  asyncHandler(loginC));
router.post('/refresh',authentication(tokenType.REFRESH),asyncHandler(rotate));
router.get(
    '/profile',
    authentication(tokenType.ACCESS),
    asyncHandler(profileC)
);
router.post('/loginWithGmail',asyncHandler(loginWithGoogle))
router.post(
    "/confirmEmail",
    validationfn(confirmEmailDto),
    asyncHandler(verifyOtpC)
);

// auth.route.js


router.post(
    "/resendOtp",
    validationfn(resendOtpDto),
    asyncHandler(resendConfirmOtpC)
);

console.log("AUTH ROUTER:", router.stack.map(layer => ({
    path: layer.route?.path,
    methods: layer.route?.methods
})));