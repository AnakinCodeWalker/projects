import fs from "fs"
import Course from "../models/Course.model.js"
import Section from "../models/Section.model.js"
import ApiError from "../utils/ApiError.js"
import asyncHandler from "../utils/asyncHandler.js"

// sirf wahi instructor badlav kar sake jiska course hai
const isCourseOwner = asyncHandler(async (req, res, next) => {
    const { courseId } = req.body || {}
    let sectionId = req.params.sectionId || req.body?.sectionId
    const subSectionId = req.params.subSectionId || req.body?.subSectionId

    let allowed = false
    if (subSectionId) {
        const section = await Section.findOne({ subSection: subSectionId })
        // bheja hua sectionId asli section se match hona chahiye
        if (section && (!sectionId || String(section._id) === sectionId)) sectionId = section._id
        else sectionId = null
    }
    if (sectionId) {
        allowed = await Course.exists({ courseContent: sectionId, instructor: req.user.id })
    } else if (courseId && !subSectionId) {
        allowed = await Course.exists({ _id: courseId, instructor: req.user.id })
    }

    if (!allowed) {
        if (req.file) fs.unlinkSync(req.file.path)
        throw new ApiError(403, "Ye course aapka nahi hai")
    }
    next()
})

export default isCourseOwner
