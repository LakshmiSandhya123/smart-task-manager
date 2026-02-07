const http = require("http");

let tasks = [];

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === "/tasks" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(tasks));
    return;
  }

  if (req.url === "/tasks" && req.method === "POST") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const task = JSON.parse(body);

      // remove old version if same id exists
      tasks = tasks.filter(t => t.id !== task.id);
      tasks.push(task);

      res.writeHead(201);
      res.end();
    });
    return;
  }

  if (req.url.startsWith("/tasks/") && req.method === "DELETE") {
    const id = req.url.split("/")[2];
    tasks = tasks.filter(t => t.id !== id);
    res.writeHead(200);
    res.end();
    return;
  }

  res.writeHead(404);
  res.end();
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});
