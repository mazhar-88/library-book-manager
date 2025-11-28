const moongose = require("mongoose");

const schema = new moongose.Schema({
    name: String,
    price: Number,
    author: String,
    category: String
},{
    collection:"booklist"
});

const BookModal = moongose.model("BookModal", schema);
module.exports = BookModal;