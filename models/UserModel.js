const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: String
}, {
    collection: "users"
});

const UserModel = mongoose.model("UserModel", UserSchema);
module.exports = UserModel;
