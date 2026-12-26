
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true
        },

        sku: {
            type: String,
            required: true,
            unique: true
        },

        stock: {
            type: Number,
            required: true,
            min: 0
        },

        purchaseCost: {
            type: Number,
            required: true,
            min: 0
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        forecastItemId: {
            type: Number,
            required: true,
            min: 1,
            max: 50
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Product", productSchema);
