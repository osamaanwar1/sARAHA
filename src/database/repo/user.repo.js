import repo from './base.repo.js'
import {User} from "../model/user.model.js";
import {Message} from "../model/message.model.js";
export const USER={  repo: repo(User)};
export const MESSAGE={  repo: repo(Message)}