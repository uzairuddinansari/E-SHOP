const isProd = process.env.NODE_ENV === "developement";

module.exports = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" :"lax",
    path: "/",
    maxAge: 24 * 60 * 60  * 1000  
};