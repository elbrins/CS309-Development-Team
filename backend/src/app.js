const path = require("path");
const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const validationErrorHandler = require("./middleware/validationErrorHandler");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);
app.use(validationErrorHandler);
// app.use(globalErrorHandler);

module.exports = app;
