// links

// const BASE_URL = "http://localhost:3000" //backend url



export const user = {
    SIGNUP_API: "/api/v1/users/signup",
    SIGNIN_API: "/api/v1/users/signin",


    LOGOUT_API: "/api/v1/users/logout",
}

export const contactUs = {
    CONTACTUS_API: "/api/v1/contactUs/details",

}

export const Profile = {
    UPDATE_API: "/api/v1/profile/update",
    ENROLLED_COURSE_API: "/api/v1/profile/enrolledCourse"

}

export const resetPassword = {
    RESET_PASSWORD_API: "/api/v1/users/resetPassword"

}

export const confirmResetPassword = {
    CONFIRM_RESET_PASSWORD_API: "/api/v1/users/confirmResetPassword"
}

export const fetchCourseCategories ={
    COURSE_CATEGORIES_API : "/api/v1/category/getAll"
}
/*

userRouter.route("/sendOtp").post(sendOtp)
userRouter.route("/signup").post(signupController)
userRouter.route("/signin").post(signinController)

userRouter.route("/refreshAccessToken").post(refreshAccessToken)

userRouter.route("/changePassword").post(authMiddleware,changePassword)
userRouter.route("/resetPassword").post(resetpasswordToken)
userRouter.route("/confirmResetPassword").post(resetpassword)

userRouter.route("/logout").post(authMiddleware, logoutUser)



export default userRouter

*/
export const course = {
    CREATE: "/api/v1/course/create",
    ALL: "/api/v1/course/allCourse",
    SECTION: "/api/v1/section",
    SUBSECTION: "/api/v1/subSection",
}
export const CHANGE_PASSWORD_API = "/api/v1/users/changePassword"
export const PROFILE_DETAILS_API = "/api/v1/profile/details"

export const COURSE_DETAILS_API = "/api/v1/course/courseDetails"
export const CATEGORY_DETAILS_API = "/api/v1/category/details"
export const RATING_CREATE_API = "/api/v1/ratingAndReviews/create"
export const RATING_ALL_API = "/api/v1/ratingAndReviews/allRating"
export const DELETE_PROFILE_API = "/api/v1/profile/delete"

export const SEND_OTP_API = "/api/v1/users/sendOtp"
export const CAPTURE_PAYMENT_API = "/api/v1/payment/capturePayment"
export const VERIFY_PAYMENT_API = "/api/v1/payment/verifySignature"
export const CATEGORY_CREATE_API = "/api/v1/category/create"
export const courseUrl = (id) => `/api/v1/course/${id}`
export const courseContentUrl = (id) => `/api/v1/course/content/${id}`
export const PROGRESS_API = "/api/v1/course/progress"
