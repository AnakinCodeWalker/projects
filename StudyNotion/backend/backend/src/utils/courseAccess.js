import mongoose from "mongoose"
import Course from "../models/Course.model.js"
import ApiError from "./ApiError.js"

export const findCourse = async (courseId) => {
    if (!mongoose.isValidObjectId(courseId))
        throw new ApiError(400, "Invalid courseId")
    const course = await Course.findById(courseId)
    if (!course)
        throw new ApiError(404, "Course not found")
    return course
}
export const isOwner = (course, user) => course.instructor.some((id) => String(id) === user.id)
export const isEnrolled = (course, user) => course.studentsEnrolled.some((id) => String(id) === user.id)
