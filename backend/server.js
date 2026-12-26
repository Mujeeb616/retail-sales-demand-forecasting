const productRoutes = require("./routes/productRoutes");
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const saleRoutes = require("./routes/saleRoutes");
require("dotenv").config();

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());
app.use("/api/products", productRoutes);
app.use("/api/sales", saleRoutes);

// Test route
app.get("/", (req, res) => {
    res.json({
        message: "Retail Sales Forecasting API is running!"
    });
});

// Get sales forecasts
app.get("/api/forecasts", (req, res) => {

    const forecastPath = path.join(
        __dirname,
        "../ml-service/data/forecast_results.csv"
    );

    try {
        const csvData = fs.readFileSync(forecastPath, "utf8");

        const rows = csvData.trim().split(/\r?\n/);

        const forecasts = rows.slice(1).map(row => {
            const values = row.split(",");

            return {
                date: values[0],
                store: Number(values[1]),
                item: Number(values[2]),
                predicted_sales: Number(values[3])
            };
        });

        res.json({
            success: true,
            total: forecasts.length,
            forecasts
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to load forecast data."
        });
    }
});

// Connect to MongoDB and start server
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.error("MongoDB connection failed:", error.message);
    });
