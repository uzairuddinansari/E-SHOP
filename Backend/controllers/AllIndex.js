const product = require("../models/product-schema")
const usermodel = require("../models/user-model")
const mongoose = require("mongoose");

module.exports.shop = async (req, res) => {
    try {
        let All_products = await product.find({});
        res.status(200).json(All_products);
    }
    catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Failed to load products" });
    }
}

module.exports.cart = async (req, res) => {
    try {
        let cart = await usermodel
            .findOne({ email: req.user.email })
            .populate("Card");

        if (!cart) {
            return res.status(404).json({ message: "User not found" });
        }

        const items = (cart.Card || []).filter(Boolean);

        res.status(200).json(items);

    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Failed to load cart" });
    }
}

module.exports.deleteCard = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid product id" });
        }

        await usermodel.findByIdAndUpdate(req.user._id, {
            $pull: { Card: req.params.id }
        });

        res.status(200).json({ message: "Product removed from cart" });
    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Failed to remove product from cart" });
    }
}

module.exports.addCard = async (req, res) => {
    try {
        let AddCard = await usermodel.findOne({
            email: req.user.email
        });

        if (!AddCard) {
            return res.status(404).json({ message: "User not found" });
        }

        AddCard.Card.push(req.params.id);

        await AddCard.save();

        res.status(200).json({ message: "Product added to cart" });

    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Failed to add product to cart" });
    }
}