
import crypto from "crypto"
import mongoose from "mongoose"
import { instance } from "../config/Razorpay.config.js"
import env from "../config/env.config.js"
import Course from "../models/Course.model.js"
import CourseProgress from "../models/CourseProgress.model.js"
import Payment from "../models/Payment.model.js"
import User from "../models/User.model.js"
import ApiError from "../utils/ApiError.js"
import ApiResponse from "../utils/ApiResponse.js"
import asyncHandler from "../utils/asyncHandler.js"
import mailsender from "../utils/mailSender.js"

const capturePayment = asyncHandler(async (req, res) => {
    const list = req.body?.courses || (req.body?.courseId ? [req.body.courseId] : [])
    if (!Array.isArray(list) || !list.length || !list.every((id) => mongoose.isValidObjectId(id)))
        throw new ApiError(400, "Valid courses are required")

    const ids = [...new Set(list.map(String))]
    // amount hamesha database se, client se kabhi nahi
    const courses = await Course.find({ _id: { $in: ids }, status: "Published" })
    if (courses.length !== ids.length)
        throw new ApiError(404, "Course not found")
    if (courses.some((c) => c.studentsEnrolled.some((s) => String(s) === req.user.id)))
        throw new ApiError(409, "Student is already Enrolled")

    const amount = Math.round(courses.reduce((sum, c) => sum + c.price, 0) * 100)  // paise
    const order = await instance.orders.create({ amount, currency: "INR", receipt: `rcpt_${Date.now()}` })
    await Payment.create({ orderId: order.id, user: req.user.id, courses: ids, amount })

    res.status(200).json(new ApiResponse(200, "Order created", {
        orderId: order.id, amount, currency: "INR", key: env.RAZORPAY_KEY
    }))
})

const verifySignature = asyncHandler(async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {}
    if (![razorpay_order_id, razorpay_payment_id, razorpay_signature].every((v) => typeof v === "string" && v))
        throw new ApiError(400, "Payment details missing")

    const expected = crypto.createHmac("sha256", env.RAZORPAY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex")
    const a = Buffer.from(expected)
    const b = Buffer.from(razorpay_signature)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b))
        throw new ApiError(400, "Invalid payment signature")

    const payment = await Payment.findOne({ orderId: razorpay_order_id, user: req.user.id })
    if (!payment)
        throw new ApiError(404, "Order not found")

    const firstTime = payment.status !== "paid"
    // enroll steps dobara chalne par bhi duplicate nahi banate
    for (const courseId of payment.courses) {
        const course = await Course.findByIdAndUpdate(courseId, { $addToSet: { studentsEnrolled: req.user.id } })
        if (!course) continue
        const progress = await CourseProgress.findOneAndUpdate(
            { courseId, userId: req.user.id },
            { $setOnInsert: { completedVideos: [] } },
            { upsert: true, returnDocument: "after" })
        await User.findByIdAndUpdate(req.user.id, { $addToSet: { courses: courseId, courseProgress: progress._id } })
    }
    payment.status = "paid"
    payment.paymentId = razorpay_payment_id
    await payment.save()

    if (firstTime) {
        mailsender(req.user.email, "Enrollment successful", "Payment received. You are now enrolled.")
            .catch((error) => console.log("Enrollment mail failed:", error.message))
    }

    res.status(200).json(new ApiResponse(200, "Payment verified, course enrolled", { courses: payment.courses }))
})

export default { capturePayment, verifySignature }

