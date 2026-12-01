import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import toast from "react-hot-toast";
import "../../public/stylesheets/Ordercheckout.css";

const BRAND = "Basta";
const money = (n) => Number(n || 0).toLocaleString("en-PK");
const finalPrice = (item) =>
    Math.round(item.price - (item.price * (item.discount || 0)) / 100);

function Ordercheckout() {
    const [cart, setCart] = useState([]);
    const [status, setStatus] = useState("loading"); // loading | ready | empty | placed | error
    const [submitting, setSubmitting] = useState(false);
    const [placedOrder, setPlacedOrder] = useState(null);

    const [form, setForm] = useState({
        fullName: "",
        phone: "",
        address: "",
        city: "",
        paymentMethod: "Cash on Delivery",
    });

    const loadCart = async () => {
        setStatus("loading");
        try {
            const res = await api.get("/cart");
            const items = Array.isArray(res.data) ? res.data : [];
            setCart(items);
            setStatus(items.length === 0 ? "empty" : "ready");
        } catch (err) {
            setStatus("error");
        }
    };

    useEffect(() => {
        loadCart();
    }, []);

    const rows = useMemo(() => {
        const map = new Map();
        cart.forEach((item) => {
            if (!item || !item._id) return;
            if (map.has(item._id)) map.get(item._id).qty += 1;
            else map.set(item._id, { ...item, qty: 1 });
        });
        return [...map.values()];
    }, [cart]);

    const totals = useMemo(() => {
        let subtotal = 0;
        let total = 0;
        rows.forEach((item) => {
            subtotal += item.price * item.qty;
            total += finalPrice(item) * item.qty;
        });
        return { subtotal, saved: subtotal - total, total };
    }, [rows]);

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        if (submitting) return;

        if (!form.fullName.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim()) {
            toast.error("Please fill all shipping details");
            return;
        }

        setSubmitting(true);
        try {
            const res = await api.post("/order", form);
            setPlacedOrder(res.data?.order || null);
            setStatus("placed");
            toast.success("Order placed successfully!");
        } catch (err) {
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="oc">
            <header className="oc-nav">
                <Link to="/Profile" className="oc-brand">
                    <svg viewBox="0 0 36 36" className="oc-logo" aria-hidden="true">
                        <rect width="36" height="36" rx="10" className="oc-logo-bg" />
                        <path
                            d="M12.5 14v-1.2a5.5 5.5 0 0 1 11 0V14h3a1 1 0 0 1 1 1.1l-1.3 11.4a2.5 2.5 0 0 1-2.5 2.2H12.3a2.5 2.5 0 0 1-2.5-2.2L8.5 15.1A1 1 0 0 1 9.5 14h3Zm2 0h7v-1.2a3.5 3.5 0 0 0-7 0V14Z"
                            fill="#fff"
                        />
                    </svg>
                    <span>{BRAND}</span>
                </Link>

                <Link to="/cart" className="oc-back">
                    Back to bag
                </Link>
            </header>

            <main className="oc-main">
                {status === "loading" && (
                    <div className="oc-state">
                        <h2>Loading checkout…</h2>
                        <p>Fetching your bag items.</p>
                    </div>
                )}

                {status === "error" && (
                    <div className="oc-state">
                        <h2>Couldn't load checkout</h2>
                        <p>Please try again.</p>
                        <button className="oc-submit" onClick={loadCart}>
                            Try again
                        </button>
                    </div>
                )}

                {status === "empty" && (
                    <div className="oc-state">
                        <h2>Your bag is empty</h2>
                        <p>Add some products before checking out.</p>
                        <Link to="/Profile" className="oc-primary-link">
                            Go to shop
                        </Link>
                    </div>
                )}

                {status === "placed" && (
                    <div className="oc-state">
                        <span className="oc-badge-ok">Order Confirmed</span>
                        <h2>Thank you for your order!</h2>
                        <p>
                            {placedOrder?._id
                                ? `Order ID: ${placedOrder._id} · Status: ${placedOrder.status || "Pending"}`
                                : "Your order has been received and is pending."}
                        </p>
                        <Link to="/Profile" className="oc-primary-link">
                            Continue shopping
                        </Link>
                    </div>
                )}

                {status === "ready" && (
                    <>
                        <div className="oc-head">
                            <h1>Checkout</h1>
                            <p>Complete your shipping details to place the order.</p>
                        </div>

                        <div className="oc-grid">
                            <section className="oc-card">
                                <h2>Shipping details</h2>
                                <form id="checkout-form" className="oc-form" onSubmit={handlePlaceOrder}>
                                    <div className="oc-row-2">
                                        <div className="oc-field">
                                            <label htmlFor="oc-name">Full name</label>
                                            <input
                                                id="oc-name"
                                                name="fullName"
                                                type="text"
                                                placeholder="Ali Khan"
                                                value={form.fullName}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>

                                        <div className="oc-field">
                                            <label htmlFor="oc-phone">Phone number</label>
                                            <input
                                                id="oc-phone"
                                                name="phone"
                                                type="tel"
                                                placeholder="0300 1234567"
                                                value={form.phone}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="oc-field">
                                        <label htmlFor="oc-address">Delivery address</label>
                                        <textarea
                                            id="oc-address"
                                            name="address"
                                            rows="3"
                                            placeholder="House #, Street, Area"
                                            value={form.address}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="oc-row-2">
                                        <div className="oc-field">
                                            <label htmlFor="oc-city">City</label>
                                            <input
                                                id="oc-city"
                                                name="city"
                                                type="text"
                                                placeholder="Karachi"
                                                value={form.city}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>

                                        <div className="oc-field">
                                            <label htmlFor="oc-payment">Payment method</label>
                                            <select
                                                id="oc-payment"
                                                name="paymentMethod"
                                                value={form.paymentMethod}
                                                onChange={handleChange}
                                            >
                                                <option value="Cash on Delivery">Cash on Delivery</option>
                                                <option value="Card">Card</option>
                                            </select>
                                        </div>
                                    </div>
                                </form>
                            </section>

                            <aside className="oc-card">
                                <h2>Order summary</h2>

                                <ul className="oc-items">
                                    {rows.map((item) => (
                                        <li className="oc-item" key={item._id}>
                                            <span
                                                className="oc-thumb"
                                                style={{ backgroundColor: item.bgColor || "#f3f0ff" }}
                                            >
                                                {item.image && (
                                                    <img
                                                        src={item.image}
                                                        alt={item.name}
                                                    />
                                                )}
                                            </span>
                                            <div className="oc-item-info">
                                                <strong>{item.name}</strong>
                                                <small>Qty: {item.qty}</small>
                                            </div>
                                            <span className="oc-item-price">
                                                Rs. {money(finalPrice(item) * item.qty)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>

                                <div className="oc-totals">
                                    <div className="oc-total-row">
                                        <span>Subtotal</span>
                                        <span>Rs. {money(totals.subtotal)}</span>
                                    </div>
                                    <div className="oc-total-row">
                                        <span>Discount</span>
                                        <span>
                                            {totals.saved > 0 ? `− Rs. ${money(totals.saved)}` : "Rs. 0"}
                                        </span>
                                    </div>
                                    <div className="oc-total-row is-final">
                                        <span>Total</span>
                                        <span>Rs. {money(totals.total)}</span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    form="checkout-form"
                                    className="oc-submit"
                                    disabled={submitting}
                                >
                                    {submitting ? "Placing order…" : "Place Order"}
                                </button>
                            </aside>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}

export default Ordercheckout;
