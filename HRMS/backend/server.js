import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import employeeRoutes from "./routes/employeeRoutes.js";

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Test & Health Route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "HRMS Backend Server is Running!",
        module: "Module 2 — Employee Management",
    });
});

// API Routes
app.use("/api/employees", employeeRoutes);

// 404 Handler for unknown API endpoints
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
