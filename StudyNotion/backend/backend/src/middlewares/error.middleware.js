const errorMiddleware = (err, req, res, next) => {

   console.log(err)

    // client ki galti ko 500 nahi banate
    if (["CastError", "ValidationError", "MulterError"].includes(err.name)) err.statusCode = 400

   res.status(err.statusCode || 500).json({
      success: false,
      statusCode: err.statusCode || 500,
      message: err.message || "Internal Server Error",
      errors: err.errors || []
   })

}

export default errorMiddleware