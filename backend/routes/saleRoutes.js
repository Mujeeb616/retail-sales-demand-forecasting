
const express = require("express");
const router = express.Router();

const Sale = require("../models/Sale");
const Product = require("../models/Product");

// GET all sales
router.get("/", async (req, res) => {
    try {
        const sales = await Sale.find()
            .sort({ createdAt: -1 });

        res.json(sales);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST complete a sale
router.post("/", async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        const qty = Number(quantity);

        if (!productId || !Number.isInteger(qty) || qty < 1) {
            return res.status(400).json({
                message: "Invalid product or quantity"
            });
        }

        // Find product
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (product.stock < qty) {
            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        // Calculate sale details
        const total = product.price * qty;
        const profit = (product.price - product.purchaseCost) * qty;

        // Decrease stock
        product.stock -= qty;
        await product.save();

        // Save sale in MongoDB
        const sale = new Sale({
            productId: product._id,
            productName: product.name,
            quantity: qty,
            sellingPrice: product.price,
            purchaseCost: product.purchaseCost,
            total,
            profit
        });

        const savedSale = await sale.save();

        res.status(201).json({
            message: "Sale completed successfully",
            sale: savedSale,
            updatedProduct: product
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
