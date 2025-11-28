//mongodb://localhost:27017/book_management
const moongose = require("mongoose");
require("dotenv").config(); 

async function connectDB() {
    try {
        await moongose.connect(process.env.MONGO_URI);
    } catch (error) {
        console.log("error while connection db", error);
    }
};

module.exports = connectDB;