import authMiddleware, { isInstructorMiddleware } from "../middlewares/authMiddleware.js"
import isCourseOwner from "../middlewares/courseOwner.middleware.js"
//  import correct middlewares here


import { Router } from "express";

import {
     createSection,
    updateSection,
    deleteSection
} from "../controllers/Section.controllers.js"

const sectionRouter = Router()

sectionRouter.route("/create").post(authMiddleware, isInstructorMiddleware, isCourseOwner, createSection)
sectionRouter.route("/update").post(authMiddleware, isInstructorMiddleware, isCourseOwner, updateSection)
sectionRouter.route("/delete/:sectionId").delete(authMiddleware, isInstructorMiddleware, isCourseOwner, deleteSection)

export default sectionRouter