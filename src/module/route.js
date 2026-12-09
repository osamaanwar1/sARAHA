import {Router} from 'express'
import {router} from "./auth/auth.route.js";
import {messageRoute} from "./message/message.route.js";
import {validation} from "../common/middleware/validation.js";
export const mainRouter = Router()
mainRouter.use('/auth',router)
mainRouter.use('/message',messageRoute)