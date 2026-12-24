import mongoose from "mongoose"
// 1 controller baki 

//studentsEnrolled: { $elemMatch: { $eq: userId } }  // to find if this user is enrolled or not ? 

import RatingAndReviews from "../models/RatingAndReviews.model.js";
import Course from "../models/Course.model.js"
import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

// createRating
const createRating = asyncHandler(async (req, res) => {

    //get userId
    //fetch Data from req body
    //check if user is enrolled or not
    //check if user already reviewed the course
    //create rating and review
    //update course with rating/review
    //return response 

    const userId = req.user.id // from middleware

    const { rating, review, courseId } = req.body
    if (!mongoose.isValidObjectId(courseId))
        throw new ApiError(400, "Invalid courseId")
    if (!(Number(rating) >= 1 && Number(rating) <= 5) || !String(review || "").trim())
        throw new ApiError(400, "Rating 1 to 5 and review are required")

    const CourseDetails = await Course.findOne({
        _id: courseId,
        studentsEnrolled: userId  // kya ye user is course mein enrolled hai?
    })
    if (!CourseDetails)
        throw new ApiError(404, "student is not enrolled in this Course")

    const alreadyReviewed = await RatingAndReviews.findOne({
        user: userId,
        course: courseId
    })

    if (alreadyReviewed)
        throw new ApiError(403, "course is already reviewed by the user")

    const ratingReview = await RatingAndReviews.create({
        rating,
        review,
        course: courseId,
        user: userId
    })

     const updatedCourseDetails = await Course.findByIdAndUpdate(
        courseId,
        { $push: { ratingAndReviews: ratingReview._id } },
        { returnDocument: "after" }
    ).select("-studentsEnrolled")

    res.status(200).json(new ApiResponse(200, "Rating and Review created successfully", {
        ratingReview,
        updatedCourseDetails
    }))
})




// getAverageRating
const getAverageRating = asyncHandler(async (req, res) => {
    const { courseId } = req.body
    if (!mongoose.isValidObjectId(courseId))
        throw new ApiError(400, "Invalid courseId")

    const [result] = await RatingAndReviews.aggregate([
        { $match: { course: new mongoose.Types.ObjectId(String(courseId)) } },
        { $group: { _id: null, average: { $avg: "$rating" }, total: { $sum: 1 } } }
    ])

    res.status(200).json(new ApiResponse(200, "Average rating", {
        averageRating: result ? Math.round(result.average * 10) / 10 : 0,
        totalRatings: result?.total || 0
    }))
})

const getAllRating = asyncHandler(async (req, res) => {

    const allRatings = await RatingAndReviews.find({})
    .sort({rating:"desc"})
    .populate({
        path:"user",
        select: "firstName lastName image"
    })
    .populate({
        path : "course",
        select : "courseName",
    })
    .exec()

    if(!allRatings)
        throw new ApiError(500,"can not fetch rating and reviews")
    
    res.status(200).json(new ApiResponse(200, "All ratings :", { allRatings }))
})


export {
    createRating,
    getAverageRating,
    getAllRating
}