
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

module.exports = async (order, customerEmail) => {

    const productsHTML = order.products.map(product => `
        <tr>
            <td style="padding:12px;border-bottom:1px solid #eee;">
                ${product.name}
            </td>
            <td style="padding:12px;border-bottom:1px solid #eee;">
                Rs. ${product.price}
            </td>
        </tr>
    `).join("");

    await transporter.sendMail({
        from: `"BASTA" <${process.env.EMAIL_USER}>`,
        to: customerEmail,
        subject: `Order Confirmed - ${order._id}`,
        html: `
        <div style="background:#f5f5f0;padding:30px;font-family:Arial;">
            <div style="max-width:600px;margin:auto;background:white;padding:30px;">

                <h1 style="letter-spacing:6px;text-align:center;">BASTA</h1>

                <h2>Thank you for your order!</h2>
                <p>Your order has been successfully placed.</p>

                <hr>

                <h3>Order Details</h3>
                <p><b>Order ID:</b> ${order._id}</p>
                <p><b>Name:</b> ${order.fullName}</p>
                <p><b>Phone:</b> ${order.phone}</p>
                <p><b>Address:</b> ${order.address}, ${order.city}</p>

                <h3>Ordered Products</h3>

                <table style="width:100%;border-collapse:collapse;">
                    <tr>
                        <th align="left">Product</th>
                        <th align="left">Price</th>
                    </tr>
                    ${productsHTML}
                </table>

                <h2>Total: Rs. ${order.price}</h2>

                <p><b>Payment:</b> ${order.paymentMethod}</p>
                <p><b>Status:</b> ${order.status}</p>

                <hr>

                <p style="text-align:center;">
                    Thank you for shopping with BASTA.
                </p>

            </div>
        </div>
        `
    });
};
