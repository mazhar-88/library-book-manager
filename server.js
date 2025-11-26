const http = require("http");
const PORT = 8000;


const server = http.createServer((req, res) => {
    res.writeHead(200,{"content-type":"text/plain"});
    res.end("Hello from server");
});

server.listen(PORT,()=>{
    console.log(`server is listening at ${PORT}`);
});