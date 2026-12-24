import cloudinary from "../config/cloudinary.config.js"
import Category from "../models/Category.model.js"
import Course from "../models/Course.model.js"
import CourseProgress from "../models/CourseProgress.model.js"
import RatingAndReviews from "../models/RatingAndReviews.model.js"
import Section from "../models/Section.model.js"
import SubSection from "../models/SubSection.model.js"
import User from "../models/User.model.js"

export const removeSubSections = async (ids) => {
    const list = await SubSection.find({ _id: { $in: ids } })
    for (const sub of list) {
        if (!sub.publicId) continue
        try {
            await cloudinary.uploader.destroy(sub.publicId, { resource_type: "video" })
        } catch (error) {
            console.log("Cloudinary delete failed:", error.message)
        }
    }
    await SubSection.deleteMany({ _id: { $in: ids } })
}

export const removeCourse = async (course) => {
    const sections = await Section.find({ _id: { $in: course.courseContent } })
    await removeSubSections(sections.flatMap((s) => s.subSection))
    await Section.deleteMany({ _id: { $in: course.courseContent } })

    const progress = await CourseProgress.find({ courseId: course._id })
    await User.updateMany({}, { $pull: { courses: course._id, courseProgress: { $in: progress.map((p) => p._id) } } })
    await CourseProgress.deleteMany({ courseId: course._id })
    await RatingAndReviews.deleteMany({ course: course._id })
    await Category.updateMany({ course: course._id }, { $pull: { course: course._id } })
    await Course.findByIdAndDelete(course._id)
}
