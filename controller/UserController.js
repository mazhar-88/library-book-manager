const UserModel = require("../models/UserModel");
const SessionModel = require("../models/SessionModel");
const crypto = require("crypto");

async function Signup(req, res) {
    try {
        let body = "";

        req.on("data", chunk => { body += chunk.toString(); });
        req.on("end", async () => {
            const data = Object.fromEntries(new URLSearchParams(body));

            const exists = await UserModel.findOne({ email: data.email });
            if (exists) {
                res.writeHead(400, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({ status: 400, message: "Email already registered" }));
            }

            const user = await UserModel.create(data);
            res.writeHead(302, { Location: "/" });
            res.end();
        });
    } catch (error) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ status: 500, message: "Internal Server Error", error: error.message }));
    }
}

async function Login(req, res) {
    try {
        let body = "";
        req.on("data", chunk => { body += chunk.toString(); });
        req.on("end", async () => {
            const data = Object.fromEntries(new URLSearchParams(body));
            const { username, password } = data;

            const user = await UserModel.findOne({ username });
            if (!user) {
                res.writeHead(404, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({ status: 404, message: "User not found" }));
            }
            if (user.password !== password) {
                res.writeHead(400, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({ status: 400, message: "Wrong password" }));
            }

            // Create session
            const sessionId = crypto.randomBytes(16).toString("hex");
            const expiresAt = new Date(Date.now() + 3600 * 1000); // 1 hour
            await SessionModel.create({
                sessionId,
                userId: user._id,
                username: user.username,
                email: user.email,
                expiresAt
            });

            // Set cookie and redirect
            res.writeHead(302, {
                "Set-Cookie": `sessionId=${sessionId}; HttpOnly; Path=/; Max-Age=3600`,
                "Location": "/book_management.html"
            });
            res.end();
        });
    } catch (error) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ status: 500, message: "Internal Server Error", error: error.message }));
    }
}

// Middleware to check session
async function requireLogin(req) {
    const cookie = req.headers.cookie;
    if (!cookie) return false;

    const match = cookie.match(/sessionId=([^;]+)/);
    if (!match) return false;

    const sessionId = match[1];
    const session = await SessionModel.findOne({ sessionId });
    if (!session) return false;

    // Check if session expired
    if (new Date() > session.expiresAt) {
        await SessionModel.deleteOne({ sessionId });
        return false;
    }
    return session;
}

// Logout
async function Logout(req, res) {
    try {
        const cookie = req.headers.cookie;
        if (cookie) {
            const match = cookie.match(/sessionId=([^;]+)/);
            if (match) {
                const sessionId = match[1];
                // Find session in DB
                const session = await SessionModel.findOne({ sessionId });
                if (session) {
                    // Delete the session document that belongs to this logged-in user
                    await SessionModel.deleteOne({ _id: session._id });
                }
            }
        }

        // Clear the cookie and redirect to login
        res.writeHead(302, {
            "Set-Cookie": `sessionId=; HttpOnly; Path=/; Max-Age=0`,
            "Location": "/"
        });
        res.end();
    } catch (error) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
            status: 500,
            message: "Internal Server Error",
            error: error.message
        }));
    }
}

module.exports = { Signup, Login, requireLogin, Logout };
