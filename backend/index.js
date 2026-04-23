require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const grievanceRoutes = require("./routes/grievanceRoutes");

const app = express();

connectDB();

app.use(cors()); // ✅ THIS FIXES YOUR ERROR
app.use(express.json());

app.use("/api", authRoutes);
app.use("/api/grievances", grievanceRoutes);

app.get("/", (req, res) => {
    res.send("Server is running...");
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});