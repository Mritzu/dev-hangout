import express from "express";
import "dotenv/config";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
import pool from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import errorHandler from "./middleware/errorMiddleware.js";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import http from "http";
import { Server } from "socket.io";
import { initializeSocket } from "./socket/socket.js";
import { setIO } from "./socket/socketInstance.js";
import reactionRoutes from "./routes/reactionRoutes.js";
import projectMemberRoutes from "./routes/projectMemberRoutes.js";
import teamInvitationRoutes from "./routes/teamInvitationRoutes.js";
import teamJoinRequestRoutes from "./routes/teamJoinRequestRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { runMigrations } from "./scripts/migrate.js";

const app = express();


const customAllowedOrigins = (process.env.FRONTEND_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const isOriginAllowed = (origin, callback) => {
    // Allow non-browser requests (mobile, curl, health-checks)
    if (!origin) return callback(null, true);

    const isLocal = origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:");
    const isVercel = origin.endsWith(".vercel.app");
    const isNetlify = origin.endsWith(".netlify.app");
    const isRender = origin.endsWith(".onrender.com");
    const isExplicit = customAllowedOrigins.includes(origin) || customAllowedOrigins.includes("*");

    if (isLocal || isVercel || isNetlify || isRender || isExplicit || process.env.NODE_ENV !== "production") {
        return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`), false);
};

app.use(cors({
    origin: isOriginAllowed,
    credentials: true,
}));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/projects", projectMemberRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reactions", reactionRoutes);
app.use("/api", teamInvitationRoutes);
app.use("/api", teamJoinRequestRoutes);
app.use("/api/files", fileRoutes);
app.use("/api", chatRoutes);

app.use(errorHandler);


app.get("/", (req, res) => {
    res.send("Dev Hangout API Running");
});

app.get("/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json(result.rows);
    } catch (err) {
        console.error("Database health check failed:", err);
        res.status(500).json({
            message: process.env.NODE_ENV === "production"
                ? "Database connection failed"
                : err.message
        });
    }
});



const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: isOriginAllowed,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        credentials: true,
    },
});

setIO(io);

initializeSocket(io);

const PORT = process.env.PORT || 5000;

server.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);
    try {
        await runMigrations();
        console.log("Database schema verified and up to date");
    } catch (err) {
        console.error("Database migration check failed:", err.message);
    }
});

// app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
// });