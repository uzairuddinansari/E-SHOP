const cookieOptions = require("../utils/cookieOptions");
const logoutAdmin = (req, res) => {
    try {
        res.clearCookie("Admin", cookieOptions);

        res.status(200).json({
            message: "Logout Successfully"
        });

    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "Logout failed" });
    }
};

module.exports = logoutAdmin;