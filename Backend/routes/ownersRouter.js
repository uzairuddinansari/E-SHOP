const express = require("express");
const router = express.Router();
const loginCheckAuth = require("../controllers/AdminAuthVerify")
const logoutAdmin = require("../controllers/AdminLogOut")
const CreateAdmin = require("../controllers/CreateAdmin")
const AdminAuth = require("../middleware/AdminCheck")
const userModel = require("../models/user-model")


if (process.env.NODE_ENV === "development") {
    router.post("/create", CreateAdmin);
}

router.get("/", (req, res) => {
    res.send("hey I am owner's");
});

router.post("/login", loginCheckAuth);

router.post("/logout", logoutAdmin)

router.get("/check/Admin", AdminAuth, (req, res) => {
    try {
        res.status(200).json({ message: "Admin verified" });
    }
    catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Admin verification failed" });
    }
});

router.get("/All/email", AdminAuth, async (req, res) => {
    try {
        let users = await userModel.find({})
            .select("_id email Card")
            .populate("Card");

        res.status(200).json(users);

    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Failed to fetch user emails" });
    }
});

module.exports = router;
