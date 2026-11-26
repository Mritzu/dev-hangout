const errorHandler = (err, req, res, next) => {

    console.error("❌ Error:", err);

    const statusCode = err.statusCode || 500;
    const message =
        process.env.NODE_ENV === "production" && statusCode >= 500
            ? "Internal Server Error"
            : err.message || "Internal Server Error";

    res.status(statusCode).json({
        success: false,
        message
    });

};

export default errorHandler;