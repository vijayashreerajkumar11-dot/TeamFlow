
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");
const authRoutes = require("./routes/authRoutes");
const workspaceRoutes = require("./routes/workspaceRoutes");
const messageRoutes = require("./routes/messageRoutes");
const jwt = require("jsonwebtoken");

// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// Create HTTP server
const server = http.createServer(app);

// Middleware
app.use(cors({
    origin: ["http://localhost:5173", process.env.FRONTEND_URL].filter(Boolean),
    methods: ["GET", "POST", "PUT", "DELETE"]
}));

app.use(express.json());
// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/workspace", workspaceRoutes);
app.use("/api/messages", messageRoutes);
// Socket.IO setup
const io = new Server(server, {
    cors: {
        origin: ["http://localhost:5173", process.env.FRONTEND_URL].filter(Boolean),
        methods: ["GET", "POST"]
    }
});
app.set("io", io);

// Welcome route
app.get("/", (req, res) => {
    res.send("Welcome to TeamFlow Backend! 🚀");
});

// API health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "TeamFlow API is running!"
    });
});

// Socket.IO connection

 // Authenticate Socket.IO connections
io.use((socket, next) => {
    try {
        const token = socket.handshake.auth?.token;

        if (!token) {
            return next(new Error("Authentication required"));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        socket.data.userId = String(decoded.id);

        next();

    } catch (error) {
        next(new Error("Invalid or expired token"));
    }
});

// Handle authenticated connections
io.on("connection", (socket) => {
    const userId = socket.data.userId;

    console.log("Authenticated user connected:", userId);

    // Join only this user's private room
    socket.join(`user:${userId}`);
    console.log("User joined private room:", `user:${userId}`);

    socket.on("disconnect", () => {
        console.log("User disconnected:", userId);
    });
});

// Server port
const PORT = process.env.PORT || 5000;

// Connect MongoDB and start server
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully! 🎉");

        server.listen(PORT, () => {
            console.log(`TeamFlow server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
    });
