const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
    sessionId: String,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "UserModal" },
    username: String,
    email: String,
    createdAt: { type: Date, default: Date.now },
    expiresAt: Date
}, {
    collection: "session"
});

const SessionModel = mongoose.model("SessionModel", sessionSchema);
module.exports = SessionModel;
