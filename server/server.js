const http = require("http");
const connectDB = require("../database/db");
const HandleRoutes = require("../routemanagement/HandelRoutes");
require("dotenv").config();

const PORT = process.env.PORT || 8000;


const server = http.createServer((req, res) => {
    HandleRoutes(req,res);
});

connectDB().then(() => {
    server.listen(PORT, () => {
        console.log(`server is listening at ${PORT} and db connected successfully`);
    });
});