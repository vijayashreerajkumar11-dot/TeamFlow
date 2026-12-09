
const express = require("express");
const router = express.Router();

const Workspace = require("../models/Workspace");
const protect = require("../middleware/authMiddleware");

// GET WORKSPACE DATA
router.get("/", protect, async (req, res) => {
    try {
        let workspace = await Workspace.findOne({
            owner: req.user._id
        });

        const isNew = !workspace;

        if (!workspace) {
            workspace = await Workspace.create({
                owner: req.user._id,
                projects: [],
                tasks: [],
                teamMembers: []
            });
        }

        res.status(200).json({
            success: true,
            isNew,
            workspace
        });

    } catch (error) {
        console.error("Get workspace error:", error.message);

        res.status(500).json({
            success: false,
            message: "Could not load workspace"
        });
    }
});

// SAVE WORKSPACE DATA
router.put("/", protect, async (req, res) => {
    try {
        const { projects, tasks, teamMembers } = req.body;

        if (
            !Array.isArray(projects) ||
            !Array.isArray(tasks) ||
            !Array.isArray(teamMembers)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid workspace data"
            });
        }

        const workspace = await Workspace.findOneAndUpdate(
            { owner: req.user._id },
            {
                $set: {
                    projects,
                    tasks,
                    teamMembers
                }
            },
            {
    returnDocument: "after",
    upsert: true,
    runValidators: true
}
        );

        res.status(200).json({
            success: true,
            message: "Workspace saved successfully!",
            workspace
        });

    } catch (error) {
        console.error("Save workspace error:", error.message);

        res.status(500).json({
            success: false,
            message: "Could not save workspace"
        });
    }
});

module.exports = router;
