const BookModal = require("../models/BookModal");


async function PostBook(req, res) {
    try {
        let body = "";

        req.on("data", (chunks) => {
            body += chunks.toString();
        });
        req.on("end", async () => {
            const data = JSON.parse(body);
            const doc = await BookModal.create(data);
            console.log(doc);
            if (doc._id) {
                res.writeHead(201, { "content-type": "text/plain" })
                res.end(JSON.stringify({
                    "status": 201,
                    "message": "Record Saved Successfully"
                }));
            }
        });

    } catch (error) {
        res.end(JSON.stringify({
            "status": 500,
            "message": "Internal Server Error",
            "error": error
        }));
    };
}

async function GetAllBooks(req, res, params) {
    try {
        const { currentPage, recordPerPage, search } = params;

        const page = Number(currentPage) || 1;
        const limit = Number(recordPerPage) || 5;
        const skip = (page - 1) * limit;

        let filter = {};

        if (search) {
            filter.name = { $regex: search, $options: "i" };
        }

        const totalcount = await BookModal.countDocuments();
        const books = await BookModal.find(filter).skip(skip).limit(limit);

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
            status: 200,
            message: "Data fetched successfully",
            data: books,
            count: totalcount,
            filtercount: books.length
        }));
    } catch (error) {
        res.end(JSON.stringify({
            status: 500,
            message: "Internal Server Error"
        }));
    }
}


async function GetBookById(req, res, docId) {
    try {
        const id = docId;
        const data = await BookModal.findById(id);
        if (data._id) {
            res.writeHead(200, { "content-type": "application/json" });
            res.end(JSON.stringify({
                "status": 200,
                "data": data
            }));
        }
    } catch (error) {
        res.end(JSON.stringify({
            "status": 500,
            "message": "Internal Server Error"
        }));
    }

}
async function DeleteBook(req, res, docId) {
    try {
        const id = docId;
        const data = await BookModal.findByIdAndDelete(id);
        // if (data._id) {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({
            "status": 200,
        }));
        // }
    } catch (error) {
        res.end(JSON.stringify({
            "status": 500,
            "message": "Internal Server Error"
        }));
    }

}

async function UpdateBook(req, res, docId) {
    try {
        let body = "";

        req.on("data", (chunks) => {
            body += chunks.toString();
        });
        req.on("end", async () => {
            const data = JSON.parse(body);
            data["_id"] = docId;
            console.log("data", data);
            console.log("typeof docId = ", typeof docId);

            const doc = await BookModal.findByIdAndUpdate(docId, data, { new: true });
            console.log(doc);
            if (doc) {
                res.writeHead(200, { "content-type": "text/plain" })
                res.end(JSON.stringify({
                    "status": 200,
                    "message": "Record update Successfully"
                }));
            }
        });

    } catch (error) {
        res.end(JSON.stringify({
            "status": 500,
            "message": "Internal Server Error",
            "error": error
        }));
    };
}


module.exports = {
    PostBook,
    GetAllBooks,
    GetBookById,
    DeleteBook,
    UpdateBook
}