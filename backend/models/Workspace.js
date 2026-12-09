
const mongoose = require("mongoose");

const workspaceSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        projects: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        },

        tasks: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        },

        teamMembers: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        }
    },
    {
        timestamps: true
    }
);

const Workspace = mongoose.model("Workspace", workspaceSchema);

module.exports = Workspace;
