import express from 'express';
const app = express();
import conf from './config/config.service.js'
import {connection} from './database/connection.js'
import {mainRouter} from "./module/route.js";
import {notFound} from "./common/middleware/notfound.js";
import {errorHandler} from "./common/utils/errorHandler.js";
import { rateLimit } from 'express-rate-limit'
import helmet from "helmet"
const  limit= rateLimit({
    limit : 3,
    windowMs:60*60*1000,
    standardHeaders: 'draft-8'
})
await connection()
import cors from 'cors'
import * as crypto from "node:crypto";
app.use(cors(), express.json());
app.use(limit)
app.use(helmet())

app.use('/uploads', express.static('uploads'));

app.use(mainRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(conf.port, () => {console.log(`Listening on port ${conf.port}`)})