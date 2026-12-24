import mongoose from "mongoose"
import CourseProgress from "../models/CourseProgress.model.js"
import Section from "../models/Section.model.js"
import User from "../models/User.model.js"
import ApiError from "../utils/ApiError.js"
import ApiResponse from "../utils/ApiResponse.js"
import asyncHandler from "../utils/asyncHandler.js"
import { findCourse, isEnrolled } from "../utils/courseAccess.js"

export const progressSummary = async (course, userId) => {
    const sections = await Section.find({ _id: { $in: course.courseContent } })
    const lectures = sections.flatMap((s) => s.subSection.map(String))
    const progress = await CourseProgress.findOne({ courseId: course._id, userId })
    const completedVideos = (progress?.completedVideos || []).map(String).filter((id) => lectures.includes(id))
    return {
        completedVideos,
        totalLectures: lectures.length,
        progressPercentage: lectures.length ? Math.round((completedVideos.length / lectures.length) * 100) : 0
    }
}

export const getCourseProgress = asyncHandler(async (req, res) => {
    const course = await findCourse(req.params.courseId)
    if (!isEnrolled(course, req.user))
        throw new ApiError(403, "You are not enrolled in this course")
    res.status(200).json(new ApiResponse(200, "Course progress", await progressSummary(course, req.user.id)))
})

const updateCourseProgess = asyncHandler(async (req, res) => {
    const { courseId, subSectionId } = req.body || {}
    if (!mongoose.isValidObjectId(subSectionId))
        throw new ApiError(400, "Invalid subSectionId")

    const course = await findCourse(courseId)
    if (!isEnrolled(course, req.user))
        throw new ApiError(403, "You are not enrolled in this course")
    if (!await Section.exists({ _id: { $in: course.courseContent }, subSection: subSectionId }))
        throw new ApiError(404, "Lecture not found in this course")

    const progress = await CourseProgress.findOneAndUpdate(
        { courseId, userId: req.user.id },
        { $addToSet: { completedVideos: subSectionId } },
        { upsert: true, returnDocument: "after" })
    await User.findByIdAndUpdate(req.user.id, { $addToSet: { courseProgress: progress._id } })

    res.status(200).json(new ApiResponse(200, "Progress updated", await progressSummary(course, req.user.id)))
})

export default updateCourseProgess
