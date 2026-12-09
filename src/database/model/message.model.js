import {model,Schema} from 'mongoose';
const messageSchema = new Schema({
    content: {
        type: String,
        required: true,
        minlength: 1,
        maxlength: 200
    },
    receiver:{
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    sender:{
        type: Schema.Types.ObjectId,
        ref: 'User',
    }


},
    {timestamps: true});
export const Message = model('Message', messageSchema);