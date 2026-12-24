import mongoose, { model, Schema } from "mongoose"

// order kis user ne kin courses ke liye banaya, ye server par yaad rakhte hai
const PaymentSchema = new Schema({
    orderId: { type: String, required: true, unique: true },
    paymentId: { type: String },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    courses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
    amount: { type: Number, required: true },
    status: { type: String, enum: ["created", "paid"], default: "created" }
}, { timestamps: true })

const Payment = model("Payment", PaymentSchema)
export default Payment
