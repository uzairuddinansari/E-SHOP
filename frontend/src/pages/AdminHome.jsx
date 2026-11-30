import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "../../public/stylesheets/AdminHome.css";

const API = import.meta.env.VITE_API_URL;

const Svg = ({ children }) => (
    <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        {children}
    </svg>
);

const BoxIcon = () => (
    <Svg>
        <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
        <path d="m3 8 9 5 9-5M12 13v8" />
    </Svg>
);
const TagIcon = () => (
    <Svg>
        <path d="M20 13 13 20a2 2 0 0 1-2.8 0L3 12.8V4h8.8L20 12.2a2 2 0 0 1 0 .8Z" />
        <circle cx="7.5" cy="8.5" r="1.2" />
    </Svg>
);
const CoinIcon = () => (
    <Svg>
        <circle cx="12" cy="12" r="9" />
        <path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.4 0-2.5.7-2.5 1.8 0 2.7 5.2 1.2 5.2 3.9 0 1.1-1.1 1.8-2.7 1.8-1.2 0-2.2-.5-2.7-1.4M12 6.5V8m0 8v1.5" />
    </Svg>
);
const PulseIcon = () => (
    <Svg>
        <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
    </Svg>
);
const PlusIcon = () => (
    <Svg>
        <path d="M12 5v14M5 12h14" />
    </Svg>
);
const MailIcon = () => (
    <Svg>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
    </Svg>
);

const money = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;

function AdminHome() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let alive = true;

        axios
            .get(`${API}/shop`, { withCredentials: true })
            .then((res) => {
                if (alive) setProducts(Array.isArray(res.data) ? res.data : []);
            })
            .catch(() => {
                if (alive) setFailed(true);
            })
            .finally(() => {
                if (alive) setLoading(false);
            });

        return () => {
            alive = false;
        };
    }, []);

    const stats = useMemo(() => {
        const total = products.length;
        const discounted = products.filter((p) => Number(p.discount) > 0).length;
        const avg = total
            ? Math.round(products.reduce((s, p) => s + Number(p.price || 0), 0) / total)
            : 0;
        return { total, discounted, avg };
    }, [products]);

    const latest = useMemo(() => products.slice(-5).reverse(), [products]);

    /* loading me "…", error me "—" */
    const show = (v) => (loading ? "…" : failed ? "—" : v);

    const cards = [
        {
            icon: <BoxIcon />,
            label: "Total products",
            value: show(stats.total),
            hint: "Items in your catalogue",
        },
        {
            icon: <TagIcon />,
            label: "On discount",
            value: show(stats.discounted),
            hint: "Products with an active discount",
        },
        {
            icon: <CoinIcon />,
            label: "Average price",
            value: show(money(stats.avg)),
            hint: "Across all products",
        },
    ];

    return (
        <div className="admin-home">
            <div className="home-head">
                <div>
                    <span>OVERVIEW</span>
                    <h2>Welcome back, Admin</h2>
                    <p>Here's what's happening in your store today.</p>
                </div>

                <Link className="home-cta" to="/AdminPanel/add-product">
                    <PlusIcon />
                    Add product
                </Link>
            </div>

            {/* ---------- stats ---------- */}
            <div className="home-stats">
                {cards.map((c) => (
                    <div className="stat-card" key={c.label}>
                        <span className="stat-icon">{c.icon}</span>
                        <span className="stat-label">{c.label}</span>
                        <h3>{c.value}</h3>
                        <small>{c.hint}</small>
                    </div>
                ))}

                <div className="stat-card">
                    <span className="stat-icon stat-icon--green">
                        <PulseIcon />
                    </span>
                    <span className="stat-label">Store status</span>
                    <h3 className="active-status">
                        <i /> Active
                    </h3>
                    <small>Your store is running</small>
                </div>
            </div>

            <div className="home-bottom">
                {/* ---------- latest products ---------- */}
                <section className="home-card">
                    <div className="home-card-head">
                        <h3>Latest products</h3>
                        <Link to="/AdminPanel/add-product">Manage all</Link>
                    </div>

                    {loading ? (
                        <p className="home-empty">Loading products…</p>
                    ) : failed ? (
                        <p className="home-empty">Couldn't load products. Please refresh.</p>
                    ) : latest.length === 0 ? (
                        <p className="home-empty">
                            No products yet.{" "}
                            <Link to="/AdminPanel/add-product">Add your first one</Link>.
                        </p>
                    ) : (
                        <ul className="home-list">
                            {latest.map((p) => (
                                <li key={p._id}>
                                    <span className="home-thumb" style={{ background: p.bgColor }}>
                                        <img
                                            src={`data:image/jpeg;base64,${p.image}`}
                                            alt={p.name}
                                        />
                                    </span>
                                    <div className="home-item">
                                        <strong>{p.name}</strong>
                                        <small>{money(p.price)}</small>
                                    </div>
                                    {Number(p.discount) > 0 && (
                                        <span className="home-badge">{p.discount}% off</span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* ---------- quick actions + welcome ---------- */}
                <div className="home-side">
                    <section className="home-card">
                        <h3>Quick actions</h3>
                        <p>Jump straight to what you need.</p>

                        <Link className="home-action" to="/AdminPanel/add-product">
                            <span>
                                <PlusIcon />
                            </span>
                            <div>
                                <strong>Add new product</strong>
                                <small>Image, price, discount and colours</small>
                            </div>
                        </Link>

                        <Link className="home-action" to="/AdminPanel/all-emails">
                            <span>
                                <MailIcon />
                            </span>
                            <div>
                                <strong>All emails</strong>
                                <small>See every user and their cart</small>
                            </div>
                        </Link>
                    </section>

                    <section className="home-card welcome-card">
                        <span className="home-tag">ADMIN PANEL</span>
                        <h3>
                            Everything
                            <br />
                            under control.
                        </h3>
                        <p>Manage your products and store from one central dashboard.</p>
                    </section>
                </div>
            </div>
        </div>
    );
}

export default AdminHome;
