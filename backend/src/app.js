const path = require("path");
const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));// إتاحة مجلد الصور المرفوعة كملفات ثابتة
app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
