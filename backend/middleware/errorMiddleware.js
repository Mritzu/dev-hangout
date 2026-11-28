const errorHandler = (err, req, res, next) => {
    console.error("❌ Error:", err);

    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // Provide helpful, actionable guidance for database network issues in cloud environments
    if (err.code === "ENOTFOUND" || err.code === "ETIMEDOUT" || err.message?.includes("connect ECONNREFUSED")) {
        statusCode = 503;
        message = "Database connection failed. If running on Render, ensure you are using the Supabase IPv4 Pooler connection string.";
    }

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV !== "production" ? { stack: err.stack, code: err.code } : {})
    });
};

export default errorHandler;