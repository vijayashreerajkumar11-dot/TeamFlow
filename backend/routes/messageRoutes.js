
const express = require("express");
const router = express.Router();

const Message = require("../models/Message");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");
// GET ALL REGISTERED USERS
router.get("/users", protect, async (req, res) => {
    try {
        const users = await User.find({
            _id: { $ne: req.user._id }
        }).select("_id name email role");

        res.status(200).json({
            success: true,
            users
        });

    } catch (error) {
        console.error("Get users error:", error.message);

        res.status(500).json({
            success: false,
            message: "Could not load users"
        });
    }
});

// GET CONVERSATION
router.get("/:userId", protect, async (req, res) => {
    try {
        const otherUserId = req.params.userId;

        if (!otherUserId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const otherUser = await User.findById(otherUserId);

        if (!otherUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const messages = await Message.find({
    $or: [
        {
            sender: req.user._id,
            recipient: otherUserId
        },
        {
            sender: otherUserId,
            recipient: req.user._id
        }
    ]
})
.populate("sender", "name email")
.populate("recipient", "name email")
.sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            messages
        });

    } catch (error) {
        console.error("Get messages error:", error.message);

        res.status(500).json({
            success: false,
            message: "Could not load messages"
        });
    }
});


// SEND MESSAGE
router.post("/:userId", protect, async (req, res) => {
    try {
        const otherUserId = req.params.userId;
        const { text } = req.body;

        if (!otherUserId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (!text || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Message cannot be empty"
            });
        }

        if (text.trim().length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Message is too long"
            });
        }

        const recipient = await User.findById(otherUserId);

        if (!recipient) {
            return res.status(404).json({
                success: false,
                message: "Recipient not found"
            });
        }

        if (String(req.user._id) === String(otherUserId)) {
            return res.status(400).json({
                success: false,
                message: "You cannot message yourself"
            });
        }

        const message = await Message.create({
            sender: req.user._id,
            recipient: otherUserId,
            text: text.trim()
        });

        const populatedMessage = await Message.findById(message._id)
            .populate("sender", "name email")
            .populate("recipient", "name email");

        const io = req.app.get("io");

if (io) {
    const roomName = `user:${otherUserId}`;

    const socketsInRoom = await io.in(roomName).fetchSockets();

    console.log("Sending message to:", roomName);
    console.log("Connected sockets in recipient room:", socketsInRoom.length);

    io.to(roomName).emit("newMessage", populatedMessage);
}

        res.status(201).json({
            success: true,
            message: populatedMessage
        });

    } catch (error) {
        console.error("Send message error:", error.message);

        res.status(500).json({
            success: false,
            message: "Could not send message"
        });
    }
});

module.exports = router;
