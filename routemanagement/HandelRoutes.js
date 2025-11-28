const fs = require("fs");
const path = require("path");
const { PostBook, GetAllBooks, GetBookById, DeleteBook, UpdateBook } = require("../controller/BookController");
const { Signup, Login, requireLogin, Logout } = require("../controller/UserController");

async function HandleRoutes(req, res) {
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const pathname = parsedUrl.pathname;
    const query = parsedUrl.searchParams;

    if (pathname == "/" && req.method == "GET") {
        const filePath = path.join(__dirname, "../public/login.html");
        return fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                return res.end("Error loading page");
            }
            res.writeHead(200, { "Content-Type": "text/html" });
            res.end(data);
        })
    }
    if (pathname === "/signup.html" && req.method === "GET") {
        const filePath = path.join(__dirname, "../public/signup.html");
        return fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                return res.end("Error loading signup page");
            }
            res.writeHead(200, { "Content-Type": "text/html" });
            res.end(data);
        });
    }
    if (pathname === "/book_management.html" && req.method === "GET") {
        const session = await requireLogin(req);
        if (!session) {
            res.writeHead(302, { "Location": "/" });
            return res.end("user is unatheticated");
        }
        const filePath = path.join(__dirname, "../public/book_management.html");
        return fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(500, { "Content-Type": "text/plain" });
                return res.end("Error loading book_management page");
            }
            res.writeHead(200, { "Content-Type": "text/html" });
            res.end(data);
        });
    }

    if (pathname === "/signup" && req.method === "POST") {
        return Signup(req, res);
    }
    if (pathname === "/login" && req.method === "POST") {
        return Login(req, res);
    }
    if (pathname === "/logout" && req.method === "DELETE") {
        return Logout(req, res);
    }

    const docId = query.get("id");
    if (pathname == "/save-book" && req.method == "POST") {
        const session = await requireLogin(req);
        if (!session) {
            res.writeHead(302, { "Location": "/" });
            return res.end("user is unatheticated");
        }
        return PostBook(req, res);
    } else if (pathname == `/get-book` && req.method == "GET") {
        const session = await requireLogin(req);
        if (!session) {
            res.writeHead(302, { "Location": "/" });
            return res.end("user is unatheticated");
        }
        const currentPage = query.get("currentpage");
        const recordPerPage = query.get("recordperpage");
        const search = query.get("search");
        return GetAllBooks(req, res, { currentPage, recordPerPage, search });
    } else if (pathname == `/get-book-by-id` && req.method == "GET") {
        const session = await requireLogin(req);
        if (!session) {
            res.writeHead(302, { "Location": "/" });
            return res.end("user is unatheticated");
        }
        return GetBookById(req, res, docId);
    } else if (pathname == `/delete-book` && req.method == "DELETE") {
        const session = await requireLogin(req);
        if (!session) {
            res.writeHead(302, { "Location": "/" });
            return res.end("user is unatheticated");
        }
        return DeleteBook(req, res, docId);
    } else if (pathname == `/update-book` && req.method == "PUT") {
        const session = await requireLogin(req);
        if (!session) {
            res.writeHead(302, { "Location": "/" });
            return res.end("user is unatheticated");
        }
        return UpdateBook(req, res, docId)
    }
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Route Not Found" }));
};

module.exports = HandleRoutes;