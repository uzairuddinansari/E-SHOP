
const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const connectDB = require("./config/mongoose-connection.js");
const expressSession = require("express-session");
const flash = require("connect-flash");
const cors = require("cors");
const PORT = process.env.PORT || 3000;

const ownersRouter = require("./routes/ownersRouter.js");
const productsRouter = require("./routes/productsRouter.js");
const usersRouter = require("./routes/usersRouter.js");
const indexRouter = require("./routes/index.js");

app.use(cors({
    origin: [
        "http://localhost:5173",
        process.env.FRONTEND_URL
    ].filter(Boolean),
    credentials: true
}));

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");

app.use(expressSession({
    resave: false,
    saveUninitialized: false,
    secret: process.env.SESSION_SECRET
}));

app.use(flash());

// DATABASE CONNECTION MIDDLEWARE
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        console.log("Database Error:", err.message);
        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// ROUTES
app.use("/", indexRouter);
app.use("/owners", ownersRouter);
app.use("/products", productsRouter);
app.use("/users", usersRouter);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = app;
