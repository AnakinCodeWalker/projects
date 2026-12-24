
import { Router } from "express"
import payment from "../controllers/Payments.controllers.js"
import authMiddleware, { isStudentMiddleware } from "../middlewares/authMiddleware.js"

const paymentRouter = Router()

paymentRouter.route("/capturePayment").post(authMiddleware, isStudentMiddleware, payment.capturePayment)
paymentRouter.route("/verifySignature").post(authMiddleware, isStudentMiddleware, payment.verifySignature)

export default paymentRouter
