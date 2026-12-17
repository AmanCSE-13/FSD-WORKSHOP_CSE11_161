
import dns from "dns";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import studentRoutes from "./routes/studentRoutes.js";

dotenv.config();

// Windows + Node c-ares can default to 127.0.0.1, causing querySrv ECONNREFUSED on mongodb+srv://
const currentDnsServers = dns.getServers();
if (
  currentDnsServers.length === 0 ||
  currentDnsServers.every((s) => s === "127.0.0.1" || s === "::1")
) {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ message: "SMS API is running" });
});

app.use("/api/students", studentRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB connection failed:", error.message);
    process.exit(1);
  });
