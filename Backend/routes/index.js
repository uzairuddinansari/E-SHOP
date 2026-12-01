const express = require("express")
const router = express.Router()
const anyAuth = require("../middleware/anyAuth")
const jwtCheck = require("../middleware/jwtCheck")
const AdminCheck = require("../middleware/AdminCheck")
const userModel = require("../models/user-model")
const Order = require("../models/order-schema")
const { shop ,cart , deleteCard,addCard} = require("../controllers/AllIndex")

router.get("/",(req,res)=>{
    res.send("Hello world")
})

router.get("/shop", anyAuth, shop);

router.get("/cart", jwtCheck, cart);

router.delete("/cart/:id", jwtCheck, deleteCard);

router.get("/add/products/:id", jwtCheck, addCard);

// Checkout route: cart verify karke frontend ko /checkout par redirect target bhejta hai
router.get("/checkout", jwtCheck, async (req, res) => {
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
});

router.post("/order", jwtCheck, async (req, res) => {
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
            const final = Math.round(product.price - (product.price * discount) / 100);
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

        user.Card = [];
        await user.save();

        res.status(201).json({ message: "Order placed successfully", order });
    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Failed to create order" });
    }
});

// 2. Saare Order mangwana - Admin Panel ke liye
router.get("/get/order", AdminCheck, async (req, res) => {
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
});

// 3. Ek Order ka Status badalna
router.put("/update/order/:id", AdminCheck, async (req, res) => {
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
});

module.exports = router;