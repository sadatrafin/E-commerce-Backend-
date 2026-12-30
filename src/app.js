const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const connectDB = require("./config/db");
const sessionConfig = require("./config/session");
const authRoutes = require("./routes/auth.routes");
const categoryRoutes = require("./routes/category.routes");
const errorMiddleware = require("./middlewares/error.middleware");

const app = express();

app.use(express.json());
app.use(sessionConfig);

connectDB();

app.use("/api/auth", authRoutes);
app.use("/api/category", categoryRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: "Route not found",
  });
});
app.use(errorMiddleware);

module.exports = app;