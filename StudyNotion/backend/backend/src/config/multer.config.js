import path from "path"
import crypto from "crypto"
import ApiError from "../utils/ApiError.js"
import multer from "multer";

export const  storage = multer.diskStorage({
    destination:function(req,file,cb){
cb(null,'public/temp/my-uploads')
        
    },


    filename: function (req , file,cb) {
        // user ka diya naam use nahi karte
        const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, "")
        cb(null, `${crypto.randomUUID()}${ext}`)
    }
    })
  
const upload = multer({
    storage,
    limits: { fileSize: 100 * 1024 * 1024, files: 1 },  // 100 MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("video/")) return cb(null, true)
        cb(new ApiError(400, "Only video files are allowed"))
    }
})

export default upload