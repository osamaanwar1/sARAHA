import z from "zod";
import {Types} from "mongoose";
export const schema = z.object({
    content:z.string().trim().min(1),
    receiver:z.string().refine(receiver=>{
        return Types.ObjectId.isValid(receiver);
    }),
    sender:z.string().trim().min(1).optional(),
}).strict()