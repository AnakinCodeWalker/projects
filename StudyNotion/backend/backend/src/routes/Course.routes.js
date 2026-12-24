import updateCourseProgess, { getCourseProgress } from "../controllers/CourseProgress.controllers.js"
import { isStudentMiddleware } from "../middlewares/authMiddleware.js"
//  add here other middleware like author , instructor..

import { Router } from "express";

import authMiddleware, { isInstructorMiddleware } from "../middlewares/authMiddleware.js"
import {
    createCourse,
    getAllCourse,
    getCourseDetails,
    getCourseContent,
    updateCourse,
    deleteCourse
} from "../controllers/Course.controllers.js"

const userRouter = Router()

// instructor protected route
userRouter.route("/create").post(authMiddleware, isInstructorMiddleware, createCourse)

userRouter.route("/allCourse").get(authMiddleware, getAllCourse)
userRouter.route("/courseDetails").post(authMiddleware, getCourseDetails)

userRouter.route("/progress").post(authMiddleware, isStudentMiddleware, updateCourseProgess)
userRouter.route("/progress/:courseId").get(authMiddleware, getCourseProgress)
userRouter.route("/content/:courseId").get(authMiddleware, getCourseContent)
userRouter.route("/:courseId")
    .patch(authMiddleware, isInstructorMiddleware, updateCourse)
    .delete(authMiddleware, deleteCourse)

export default userRouter