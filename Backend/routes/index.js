const express = require("express")
const router = express.Router()
const anyAuth = require("../middleware/anyAuth")
const jwtCheck = require("../middleware/jwtCheck")
const AdminCheck = require("../middleware/AdminCheck")
const product = require("../models/product-schema")
const mongoose = require("mongoose")
const { shop ,cart , deleteCard,addCard ,checkout ,order ,getOrders,updateOrderStatus} = require("../controllers/AllIndex")

router.get("/",(req,res)=>{
    res.send("Hello world")
})

router.get("/shop", anyAuth, shop);

router.get("/cart", jwtCheck, cart);

router.delete("/cart/:id", jwtCheck, deleteCard);

router.get("/add/products/:id", jwtCheck, addCard);

// Checkout route: cart verify karke frontend ko /checkout par redirect target bhejta hai
router.get("/checkout", jwtCheck, checkout);

router.post("/order", jwtCheck, order);

// 2. Saare Order mangwana - Admin Panel ke liye
router.get("/get/order", AdminCheck, getOrders);

// 3. Ek Order ka Status badalna
router.put("/update/order/:id", AdminCheck, updateOrderStatus);


router.get("/article/:id",anyAuth, async (req, res) => {
    const { id } = req.params;
    try{
    const article = await product.findById(id);

    if (!article) {
        return res.status(404).json({ message: "Article not found" });
    }

    if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid product ID" });
   }

    res.status(200).json(article);

    }catch(err){
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;