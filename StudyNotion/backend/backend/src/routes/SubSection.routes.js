import authMiddleware, { isInstructorMiddleware } from "../middlewares/authMiddleware.js"
import isCourseOwner from "../middlewares/courseOwner.middleware.js"
// import correct middlewares here

import { Router } from "express";

const subSectionRouter = Router()

import {
    createSubSection,
        updateSubSection,
        deleteSubSection
} from "../controllers/SubSection.controller.js"
import upload from "../config/multer.config.js";


subSectionRouter.route("/create").post(authMiddleware, isInstructorMiddleware, upload.single("video"), isCourseOwner, createSubSection)
subSectionRouter.route("/update").patch(authMiddleware, isInstructorMiddleware, upload.single("video"), isCourseOwner, updateSubSection)
subSectionRouter.route("/delete/:subSectionId").delete(authMiddleware, isInstructorMiddleware, isCourseOwner, deleteSubSection)


export default subSectionRouter