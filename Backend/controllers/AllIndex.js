const product = require("../models/product-schema")
const usermodel = require("../models/user-model")
const mongoose = require("mongoose");
const userModel = require("../models/user-model")
const Order = require("../models/order-schema")
const sendOrderEmail = require("./sendOrderEmail");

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

        const rawQty = parseInt(req.query.qty, 10);
        const qty = Number.isFinite(rawQty) && rawQty > 0 ? Math.min(rawQty, 100) : 1;

        for (let i = 0; i < qty; i++) {
            AddCard.Card.push(req.params.id);
        }

        await AddCard.save();

        res.status(200).json({ message: `${qty} ${qty === 1 ? "product" : "products"} added to cart` });

    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Failed to add product to cart" });
    }
}


module.exports.checkout = async (req, res) => {
    try {
        const user = await userModel.findById(req.user._id);
        if (!user || !user.Card || user.Card.length === 0) {
            return res.status(400).json({ message: "Your cart is empty" });
        }
        return res.status(200).json({ redirect: "/checkout" });
    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Failed to proceed to checkout" });
    }
}

module.exports.order = async (req, res) => {
    try {
        const { fullName, phone, address, city, paymentMethod } = req.body;

        const user = await userModel.findById(req.user._id).populate("Card");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const cartProducts = (user.Card || []).filter(Boolean);

        if (cartProducts.length === 0) {
            return res.status(400).json({ message: "Your cart is empty" });
        }

        const totalPrice = cartProducts.reduce((total, product) => {
            const discount = Number(product.discount) || 0;
            const final = Math.round(
                product.price - (product.price * discount) / 100
            );
            return total + final;
        }, 0);

        const order = await Order.create({
            products: cartProducts.map((p) => p._id),
            price: totalPrice,
            userEmail: user.email,
            fullName: fullName || user.fullName,
            phone: phone || "",
            address: address || "",
            city: city || "",
            paymentMethod: paymentMethod || "Cash on Delivery",
            status: "Pending",
        });

        // Cart empty
        user.Card = [];
        await user.save();

        // Populate products for invoice
        const populatedOrder = await Order.findById(order._id)
            .populate("products");

        // Send confirmation email
        try {
            await sendOrderEmail(populatedOrder, user.email);
            console.log("Order confirmation email sent!");
        } catch (emailError) {
            console.log("Email Error:", emailError.message);
        }

        return res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (err) {
        console.log(err.message);

        return res.status(500).json({
            message: "Failed to create order"
        });
    }
};


module.exports.getOrders = async (req, res) => {
    try {
        const orders = await Order.find({})
            .populate("products")
            .sort({ createdAt: -1 });

        const formatted = orders.map((order) => {
            const obj = order.toObject();
            obj.products = (obj.products || []).filter(Boolean);
            return obj;
        });

        res.status(200).json(formatted);
    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Failed to load orders" });
    }
}

module.exports.updateOrderStatus = async (req, res) => {
    try {
        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { returnDocument: "after" }
        ).populate("products");

        if (!updatedOrder) {
            return res.status(404).json({ message: "Order not found" });
        }

        const obj = updatedOrder.toObject();
        obj.products = (obj.products || []).filter(Boolean);

        res.status(200).json(obj);
    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Failed to update order status" });
    }
}