import { useEffect, useState } from "react";
import api from "../api/axios";
import "../../public/stylesheets/AllEmails.css";

const API = import.meta.env.VITE_API_URL;

/* ---------- ek cart product ki chhoti row ---------- */
function CartItem({ product, qty }) {
    const total = (product.price || 0) * qty;
    return (
        <li className="ae-item">
            <span className="ae-thumb" style={{ background: product.bgColor }}>
                {product.image ? (
                    <img src={product.image} alt={product.name} />
                ) : (
                    <span style={{ fontSize: 10, color: "#999" }}>No img</span>
                )}
            </span>

            <span className="ae-item-name">{product.name}</span>
            <span className="ae-item-qty">×{qty}</span>
            <span className="ae-item-price">Rs. {total.toLocaleString("en-PK")}</span>
        </li>
    );
}

/* helper: cart array me same product ko group karo */
function groupCart(cart) {
    const map = new Map();
    cart.forEach((item) => {
        if (!item || !item._id) return;
        if (map.has(item._id)) {
            map.get(item._id).qty += 1;
        } else {
            map.set(item._id, { ...item, qty: 1 });
        }
    });
    return [...map.values()];
}

/* ---------- ek user ka card (click karo to cart khulta hai) ---------- */
function UserCard({ user, isOpen, onToggle }) {
    const cart = user.Card || [];
    const grouped = groupCart(cart);
    const uniqueCount = grouped.length;
    const totalQty = grouped.reduce((s, g) => s + g.qty, 0);
    const totalPrice = grouped.reduce((s, g) => s + (g.price || 0) * g.qty, 0);

    return (
        <li className="ae-user">
            <button type="button" className="ae-user-head" onClick={onToggle} aria-expanded={isOpen}>
                <span className="ae-avatar">{user.email?.[0]?.toUpperCase() || "?"}</span>

                <span className="ae-user-info">
                    <strong>{user.email}</strong>
                    <small>ID: {user._id}</small>
                </span>

                <span className={`ae-count ${cart.length === 0 ? "is-empty" : ""}`}>
                    {uniqueCount} {uniqueCount === 1 ? "product" : "products"} · {totalQty} {totalQty === 1 ? "item" : "items"}
                </span>

                <span className={`ae-arrow ${isOpen ? "is-open" : ""}`} aria-hidden="true">
                    ▾
                </span>
            </button>

            {isOpen && (
                <div className="ae-cart">
                    <h4>Cart products</h4>

                    {grouped.length === 0 ? (
                        <p className="ae-note">This user's cart is empty.</p>
                    ) : (
                        <>
                            <ul className="ae-items">
                                {grouped.map((product) => (
                                    <CartItem key={product._id} product={product} qty={product.qty} />
                                ))}
                            </ul>
                            <div className="ae-cart-total">
                                <strong>Total: {totalQty} items · Rs. {totalPrice.toLocaleString("en-PK")}</strong>
                            </div>
                        </>
                    )}
                </div>
            )}
        </li>
    );
}

/* ---------- main page ---------- */
function AllEmails() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [openId, setOpenId] = useState(null); // kaunsa user khula hai

    useEffect(() => {
        api
            .get("/owners/all/email")
            .then((res) => setUsers(res.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    /* search: email me type kiya hua text dhoondo */
    const shown = users.filter((u) =>
        (u.email || "").toLowerCase().includes(search.trim().toLowerCase())
    );

    /* upar wale 3 numbers */
    const withCart = users.filter((u) => (u.Card || []).length > 0).length;
    const totalItems = users.reduce((sum, u) => sum + (u.Card || []).length, 0);

    const toggle = (id) => setOpenId(openId === id ? null : id);

    if (loading) return <p className="ae-state">Loading users…</p>;
    if (error) return <p className="ae-state ae-state--error">{error}</p>;

    return (
        <div className="ae">
            {/* ---------- numbers ---------- */}
            <div className="ae-stats">
                <div className="ae-stat">
                    <span>Total users</span>
                    <strong>{users.length}</strong>
                </div>
                <div className="ae-stat">
                    <span>Users with items in cart</span>
                    <strong>{withCart}</strong>
                </div>
                <div className="ae-stat">
                    <span>Items in all carts</span>
                    <strong>{totalItems}</strong>
                </div>
            </div>

            {/* ---------- list ---------- */}
            <section className="ae-panel">
                <div className="ae-panel-head">
                    <h2>
                        All users <em>{shown.length}</em>
                    </h2>

                    <input
                        className="ae-search"
                        type="search"
                        placeholder="Search by email"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Search users by email"
                    />
                </div>

                {shown.length === 0 ? (
                    <p className="ae-note">
                        {users.length === 0 ? "No users have signed up yet." : "No email matches your search."}
                    </p>
                ) : (
                    <ul className="ae-users">
                        {shown.map((user) => (
                            <UserCard
                                key={user._id}
                                user={user}
                                isOpen={openId === user._id}
                                onToggle={() => toggle(user._id)}
                            />
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}

export default AllEmails;