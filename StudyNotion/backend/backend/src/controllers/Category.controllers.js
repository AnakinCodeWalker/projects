import { findCourse } from "../utils/courseAccess.js"
// last controller remaining

//  only admin can create the Category.
// course creation se phele tag bana hoga 

import ApiError from "../utils/ApiError.js"
import ApiResponse from "../utils/ApiResponse.js"
import asyncHandler from "../utils/asyncHandler.js"
import Category from "../models/Category.model.js"
import Course from "../models/Course.model.js"
// tag -  course  - content  - section - subsection - video  

//  use  normal and isAdmin middleware

// get the detials and create and update in the course model as well.
// done 
const createCategoryController = asyncHandler(async (req, res) => {
    const { courseId, name, description } = req.body
    if (!name || !description)
        throw new ApiError(400, "Invalid Inputs")
    if (await Category.exists({ name: String(name).trim() }))
        throw new ApiError(409, "Category already exists")

    let course = null  // courseId optional hai
    if (courseId) {
        course = await findCourse(courseId)
    }

    const createdCategory = await Category.create({ name, description, course: course ? [course._id] : [] })
    if (course) {
        await Category.updateMany({ _id: { $ne: createdCategory._id } }, { $pull: { course: course._id } })
        course.category = createdCategory._id
        await course.save()
    }

    res.status(200).json(new ApiResponse(200, "Category created successfully", {
        createdCategory,
        updatedCourse: course
    }))
})

const showAllCategoryController = asyncHandler(async (req, res) => {

    const allCategory = await Category.find({}, {
        name: true,
        description: true
    })
    if (!allCategory)
        throw new ApiError(400, "can not get All category")

    res.status(200).json(new ApiResponse(200, "All Category : ", {
        tag: allCategory
    }))

})

//  where pulbished == true Published  : ["true","draft"]

/*
populate({
    path: " model field name  / refrence field" 
    select: "fields To Return"
    match: { condition: value },
    options: { sort: {}, limit: {} }
    populate: {
        path: "nestedRefrence"
    }
})

populate("RefrenceModelFieldName")
*/

/// this is wrong. actuallly...

const categoryPageDetails = asyncHandler(async (req, res) => {
    const { categoryId } = req.body
    if (!categoryId)
        throw new ApiError(400, "Incorrect Inputs / invalid categoryId")

    const published = {
        path: "course",
        match: { status: "Published" },
        select: "courseName courseDescription price thumbnail",
        options: { sort: { createdAt: -1 } },
        perDocumentLimit: 10
    }

    const selectedCategory = await Category.findById(categoryId).populate(published)
    if (!selectedCategory)
        throw new ApiError(404, "Category not found")

    const otherCategories = await Category.find({ _id: { $ne: categoryId } }).populate(published)

    res.status(200).json(new ApiResponse(200, "Category details", {
        "selectedCourse": selectedCategory,
        "fetchedCategory": otherCategories
    }))
})

export {
    createCategoryController,
    showAllCategoryController,
    categoryPageDetails
}