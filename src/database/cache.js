import configService from "../config/config.service.js";

import Redis from "ioredis";
import {InternalServerException} from "../common/utils/exception.js";
import * as config from "../config/config.service.js";
console.log("NODE_ENV:", process.env.NODE_ENV);
console.log("REDIS_URL exists:", Boolean(config.default.REDIS_URL));
console.log("REDIS_URL:", configService.REDIS_URL);
const client= new Redis(`rediss://default:gQAAAAAAA3f5AAIgcDE3NDY1OTUxNWJjZWU0MWQ4YjJlMmQ2MmYzMDIyYTg3Ng@advanced-ray-227321.upstash.io:6379`);
export async function set(key,value,ttl = 60) {
   return await client.set(key,value,'EX',ttl);
}
export async function del(key,) {
    return await client.del(key);
}
export async function get(key) {
    return await client.get(key);
}
export async function setNX(key,value,ttl=60) {
    return await client.set(key,value,'EX',ttl,'NX');
}
export async function incWithTTL(key,ttl=60) {
    const result= await client.multi().set(key,'0','EX',ttl,'NX').incr(key).exec()
    return Number(result[1][1])
}
export async function tx(commands) {
    const result = await client.multi(commands).exec()
    const errors= result.find(([err])=>err)
    if (errors){
        InternalServerException('internal error occurred')
    }
    return result.map(([,res])=>res)
}
export function ttl(key) {
    return client.ttl(key);
}