import toast from "react-hot-toast"
import { apiConnector } from "../apiconnector"
import { CAPTURE_PAYMENT_API, VERIFY_PAYMENT_API } from "../api"

const loadScript = () => new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.onload = () => resolve(true)
    script.onerror = () => { script.remove(); resolve(false) }
    document.body.appendChild(script)
})

export async function buyCourses(courses, user, onSuccess) {
    try {
        if (!await loadScript()) return toast.error("Razorpay load nahi hua")
        const { data } = await apiConnector("POST", CAPTURE_PAYMENT_API, { courses })
        const order = data.data
        new window.Razorpay({
            key: order.key,
            amount: order.amount,
            currency: order.currency,
            order_id: order.orderId,
            name: "StudyNotion",
            prefill: { email: user.email },
            handler: async (response) => {
                try {
                    await apiConnector("POST", VERIFY_PAYMENT_API, response)
                    toast.success("Payment successful")
                    onSuccess()
                } catch (error) {
                    toast.error(error.response?.data?.message || "Payment verify nahi hua")
                }
            }
        }).open()
    } catch (error) {
        toast.error(error.response?.data?.message || "Payment start nahi hua")
    }
}
