import { useEffect, useState } from "react";
import axios from "axios";
import "../../public/stylesheets/AllEmails.css";

const API = import.meta.env.VITE_API_URL;

/* ---------- ek cart product ki chhoti row ---------- */
function CartItem({ product }) {
    return (
        <li className="ae-item">
            <span className="ae-thumb" style={{ background: product.bgColor }}>
                <img src={`data:image/jpeg;base64,${product.image}`} alt={product.name} />
            </span>

            <span className="ae-item-name">{product.name}</span>
            <span className="ae-item-price">Rs. {product.price}</span>
        </li>
    );
}

/* ---------- ek user ka card (click karo to cart khulta hai) ---------- */
function UserCard({ user, isOpen, onToggle }) {
    const cart = user.Card || []; // agar Card na ho to crash na ho

    return (
        <li className="ae-user">
            <button type="button" className="ae-user-head" onClick={onToggle} aria-expanded={isOpen}>
                <span className="ae-avatar">{user.email?.[0]?.toUpperCase() || "?"}</span>

                <span className="ae-user-info">
                    <strong>{user.email}</strong>
                    <small>ID: {user._id}</small>
                </span>

                <span className={`ae-count ${cart.length === 0 ? "is-empty" : ""}`}>
                    {cart.length} {cart.length === 1 ? "item" : "items"}
                </span>

                <span className={`ae-arrow ${isOpen ? "is-open" : ""}`} aria-hidden="true">
                    ▾
                </span>
            </button>

            {isOpen && (
                <div className="ae-cart">
                    <h4>Cart products</h4>

                    {cart.length === 0 ? (
                        <p className="ae-note">This user's cart is empty.</p>
                    ) : (
                        <ul className="ae-items">
                            {cart.map((product, index) => (
                                <CartItem key={`${product._id}-${index}`} product={product} />
                            ))}
                        </ul>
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
        axios
            .get(`${API}/owners/all/email`, { withCredentials: true })
            .then((res) => setUsers(res.data))
            .catch((err) =>
                setError(err.response?.data?.message || "Something went wrong")
            )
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