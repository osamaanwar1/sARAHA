import nodemailer from 'nodemailer'
import configService from "../../config/config.service.js";
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
        user: configService.EMAIL,
        pass: configService.EMAIL_PASSWORD,
    }
})

export async function sendEmail(email,subject,text){
    const info = await transporter.sendMail({
        from: '" Saraha App "<configService.EMAIL>',
        to: email,
        subject,
        text
    })

}