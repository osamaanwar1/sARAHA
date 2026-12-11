import {getMessage, sendMessage,uploadProPic} from "./message.service.js";
import {response} from "../../common/utils/response.js";

export async function sendAnonymousMessage(req, res) {
    const {content,receiver}= req.body;
    await sendMessage(content,receiver);
    response({res,status:200,data:null,message:"message send successfully"});
}
export async function viewMessages(req, res) {
    const id=req.user?.id
    const limit=parseInt(req.query.limit)
    const page=parseInt(req.query.page)
    const messages=await getMessage(id,page,limit);
    response({res,status:200,data:messages,messages:'this is U messages'});
}
export async function uploadProfilePic(req, res) {
    const id= req.user?.id
    const user=await uploadProPic(id,req.file.path)
    response({res,status:200,data:user,message:"profilePic"});
}