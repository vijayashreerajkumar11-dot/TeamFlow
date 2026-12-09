
const express = require("express");

const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Protected profile route
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "You are authenticated!",
        user: req.user
    });
});

module.exports = router;
