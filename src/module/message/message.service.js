import {MESSAGE, USER} from "../../database/repo/user.repo.js";
import * as exception from "../../common/utils/exception.js";
import fs from "node:fs";
const User=USER.repo
const Message=MESSAGE.repo
export async function sendMessage(content,receiver,sender) {
    const senderId=req.user?.sub
    const user = await User.findById({id:receiver});
    if (!user) {
    exception.NotFoundException('user not found');
    }
    const message = Message.create({data:{content,receiver,sender:senderId}});
    return message;
}
export async function getMessage(id,page,limit){

    return await Message.pagination({filter:{receiver:id},page,limit,
    sort:{createdAt:-1},
    populate:{path:'sender',select:'fullName email'},
    projection:{ content: 1, sender: 1, createdAt: 1 }});

}
export async function uploadProPic(userId,image){
    console.log(userId);
    const user = await User.findById({ id: userId });
    if (!user) {
        exception.NotFoundException('user not found');
    }
    if (user.image) {
        fs.unlinkSync(user.image)
    }
    const updatedUser=await User.findByIdAndUpdate({id:userId,updates:{image},options:{new:true}});

return updatedUser;
}