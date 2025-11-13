// server.js
const http = require("http");
require("dotenv").config();
const app = require("./app");
const { createDbConnection } = require("./connectDb");

const PORT = process.env.PORT;
const dbName = process.env.DB_NAME;
const url = process.env.DB_URL;

const startServer = async () => {
  try {
    await createDbConnection(dbName, url);

    const server = http.createServer(app);

    server.listen(PORT, () => {
      console.log("Server listening on port", PORT);
    });
  } catch (err) {
    console.error(" Failed to start server:", err);
    process.exit(1);
  }
};

startServer();
