import mongoose from "mongoose"
import { findCourse, isOwner, isEnrolled } from "../utils/courseAccess.js"
import { removeCourse } from "../utils/removeData.js"
//   last controller remaining

import ApiError from "../utils/ApiError.js"
import ApiResponse from "../utils/ApiResponse.js"
import Category from "../models/Category.model.js"
import asyncHandler from "../utils/asyncHandler.js"
import Course from "../models/Course.model.js"
import { createCourseInput } from "anakincodewalker"
import User from "../models/User.model.js"

const createCourse = asyncHandler(async (req, res) => {

    const result = createCourseInput.safeParse(req.body)

    if (!result.success)
        throw new ApiError(400, "Invlaid inputs.")

    const { courseName,
        courseDescription,
        whatYouWillLearn,
        price,
        thumbnail,
        tag,
        instructions,
        status
    } = result.data
    const userId = req.user.id

    const { categoryId } = req.body
    if (categoryId && !(mongoose.isValidObjectId(categoryId) && await Category.exists({ _id: categoryId })))
        throw new ApiError(404, "Category not found")
    // add the url u will get from the req.files from cloudinary 3rd video 58 : 00

    const createdCourse = await Course.create({
        courseName,
        courseDescription,
        instructor: [userId], //instructorId
        whatYouWillLearn,
        price,
        thumbnail,
        tag,
        instructions,
        status
    })

    if (!createdCourse)
        throw new ApiError(400, "Can not create course")

    //course id into User model.
    if (categoryId) {
        await Category.findByIdAndUpdate(categoryId, { $addToSet: { course: createdCourse._id } })
        createdCourse.category = categoryId
        await createdCourse.save()
    }

    const updatedUser = await User.findByIdAndUpdate(userId, {
        $push: {
            courses: createdCourse._id
        }
    }, { new: true })

    if (!updatedUser)
        throw new ApiError(409, "can not update User")

    res.status(201)
        .json(new ApiResponse(201, "course created Successfully",
            {
                createdCourse
            }))
})

//  add pagination logic in this one 
// add middleware into this one kyuki , isAdmin kyuki only he can create the course.
// u could add the sort and limit in the filter option in populate queries.

const getAllCourse = asyncHandler(async (req, res) => {
    // sabko published dikhte hai, instructor ko apne drafts bhi
    const filter = req.user.role === "Admin" ? {} : { $or: [{ status: "Published" }, { instructor: req.user.id }] }

    const allCourse = await Course.find(filter)
        .populate({ path: "instructor", select: "firstName lastName" })
        .populate({ path: "courseContent", populate: { path: "subSection", select: "title timeDuration description" } })
        .populate({ path: "ratingAndReviews", select: "user rating review" })
        .populate({ path: "category", select: "name description" })
        .lean()

    const courses = allCourse.map((course) => {
        const mine = req.user.role === "Admin" || course.instructor.some((i) => String(i._id) === req.user.id)
        const studentsCount = course.studentsEnrolled?.length || 0
        if (!mine) delete course.studentsEnrolled
        return { ...course, studentsCount }
    })

    return res.status(200).json(new ApiResponse(200, "All courses", { Courses: courses }))
})

const getCourseContent = asyncHandler(async (req, res) => {
    const course = await findCourse(req.params.courseId)
    if (!(isEnrolled(course, req.user) || isOwner(course, req.user) || req.user.role === "Admin"))
        throw new ApiError(403, "Buy this course to watch lectures")

    await course.populate({ path: "courseContent", populate: { path: "subSection" } })
    const data = course.toObject()
    delete data.studentsEnrolled

    res.status(200).json(new ApiResponse(200, "Course content", { course: data }))
})

const updateCourse = asyncHandler(async (req, res) => {
    const course = await findCourse(req.params.courseId)
    if (!isOwner(course, req.user))
        throw new ApiError(403, "This is not your course")

    const result = createCourseInput.partial().safeParse(req.body)
    if (!result.success)
        throw new ApiError(400, "Invalid inputs", result.error.issues)

    const { categoryId } = req.body
    if (categoryId) {
        if (!(mongoose.isValidObjectId(categoryId) && await Category.exists({ _id: categoryId })))
            throw new ApiError(404, "Category not found")
        await Category.updateMany({ course: course._id }, { $pull: { course: course._id } })
        await Category.findByIdAndUpdate(categoryId, { $addToSet: { course: course._id } })
        course.category = categoryId
    }

    course.set(result.data)  // publish: { status: "Published" }
    await course.save()

    res.status(200).json(new ApiResponse(200, "Course updated", { updatedCourse: course }))
})

const deleteCourse = asyncHandler(async (req, res) => {
    const course = await findCourse(req.params.courseId)
    if (!isOwner(course, req.user) && req.user.role !== "Admin")
        throw new ApiError(403, "This is not your course")
    if (course.studentsEnrolled.length && req.user.role !== "Admin")
        throw new ApiError(409, "Students are enrolled, move it to Draft instead")

    await removeCourse(course)
    res.status(200).json(new ApiResponse(200, "Course deleted"))
})

const getCourseDetails = asyncHandler(async (req, res) => {
    const { courseId } = req.body
    if (!courseId)
        throw new ApiError(400, "courseId is required")

    // videoUrl jaan-boojh kar nahi bheja, warna bina payment video mil jayega
    const courseDetails = await Course.findOne({ _id: courseId, status: "Published" })
        .select("-studentsEnrolled")
        .populate({ path: "instructor", select: "firstName lastName image" })
        .populate({ path: "category", select: "name description" })
        .populate({ path: "courseContent", populate: { path: "subSection", select: "title timeDuration description" } })

    if (!courseDetails)
        throw new ApiError(404, "Course not found")

    return res.status(200).json(new ApiResponse(200, "Course details", {
        "Course Details": courseDetails
    }))
})

export {
    getCourseContent,
    updateCourse,
    deleteCourse,
    createCourse,
    getAllCourse,
    getCourseDetails
}