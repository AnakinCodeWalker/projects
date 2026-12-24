import  { Schema, model } from "mongoose";
import mailsender from "../utils/mailSender.js";

const otpSchema = new Schema({
    email: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        required: true,

    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 5 * 60,
    },
    attempts: {
        type: Number,
        default: 0
    }

}, { timestamps: true })


async function sendVerificationMail(email, otp) {
    await mailsender(email, "Verification OTP", `Your OTP is ${otp}. It is valid for 5 minutes.`)
}

otpSchema.pre("save",async function () {
    await sendVerificationMail(this.email,this.otp)
    
})
const Otp = model("Otp", otpSchema)
export default Otp