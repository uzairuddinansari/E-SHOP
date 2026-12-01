import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import toast from "react-hot-toast";
import "../../public/stylesheets/AdminLayout.css";

const API = import.meta.env.VITE_API_URL;

/* topbar ka title / subtitle, route ke hisab se */
const PAGES = {
    "/adminpanel": {
        title: "Dashboard",
        sub: "A quick look at how your store is doing",
    },
    "/adminpanel/add-product": {
        title: "Products",
        sub: "Add, edit and manage your catalogue",
    },
    "/adminpanel/all-emails": {
        title: "Emails",
        sub: "All users and what is in their carts",
    },
    "/adminpanel/orders": {
        title: "Orders",
        sub: "Manage customer orders and update their status",
    },
};

/* ---------- small inline icons ---------- */
const Svg = ({ children }) => (
    <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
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

const DashboardIcon = () => (
    <Svg>
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </Svg>
);

const BoxIcon = () => (
    <Svg>
        <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
        <path d="m3 8 9 5 9-5M12 13v8" />
    </Svg>
);

const MailIcon = () => (
    <Svg>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
    </Svg>
);

const OrdersIcon = () => (
    <Svg>
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="1" />
        <path d="M9 12h6M9 16h4" />
    </Svg>
);

const LogoutIcon = () => (
    <Svg>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="m16 17 5-5-5-5M21 12H9" />
    </Svg>
);

const MenuIcon = () => (
    <Svg>
        <path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
);

const navClass = ({ isActive }) => `adl-link${isActive ? " is-active" : ""}`;

function AdminLayout() {
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const [open, setOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const key = pathname.toLowerCase().replace(/\/+$/, "");
    const page = PAGES[key] || PAGES["/adminpanel"];

    /* mobile drawer: Escape dabane par band */
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    const closeMenu = () => setOpen(false);

    const handleLogout = async () => {
        if (loggingOut) return;
        try {
            setLoggingOut(true);
            await api.post("/owners/logout");
            toast.success("Logged out");
            navigate("/login/admin", { replace: true });
        } catch {
            setLoggingOut(false);
        }
    };

    return (
        <div className="adl">
            {/* ---------- sidebar ---------- */}
            <aside
                className={`adl-side ${open ? "is-open" : ""}`}
                aria-label="Admin navigation"
            >
                <div className="adl-brand">
                    <img  id="Admin-Logo" src="" alt="" />
                    <div>
                        <strong>Shop admin</strong>
                        <small>Control panel</small>
                    </div>
                </div>

                <nav className="adl-nav">
                    <p className="adl-nav-label">Main</p>

                    <NavLink to="/AdminPanel" end className={navClass} onClick={closeMenu}>
                        <DashboardIcon />
                        <span>Dashboard</span>
                    </NavLink>

                    <NavLink
                        to="/AdminPanel/add-product"
                        className={navClass}
                        onClick={closeMenu}
                    >
                        <BoxIcon />
                        <span>Products</span>
                    </NavLink>

                    <NavLink
                        to="/AdminPanel/all-emails"
                        className={navClass}
                        onClick={closeMenu}
                    >
                        <MailIcon />
                        <span>Emails</span>
                    </NavLink>

                    <NavLink
                        to="/AdminPanel/orders"
                        className={navClass}
                        onClick={closeMenu}
                    >
                        <OrdersIcon />
                        <span>Orders</span>
                    </NavLink>
                </nav>

                <div className="adl-foot">
                    <div className="adl-user">
                        <span className="adl-avatar" aria-hidden="true">
                            A
                        </span>
                        <div>
                            <strong>Administrator</strong>
                            <small>Store owner</small>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="adl-logout"
                        onClick={handleLogout}
                        disabled={loggingOut}
                    >
                        <LogoutIcon />
                        <span>{loggingOut ? "Logging out…" : "Log out"}</span>
                    </button>
                </div>
            </aside>

            {open && <div className="adl-scrim" onClick={closeMenu} aria-hidden="true" />}

            {/* ---------- content ---------- */}
            <div className="adl-body">
                <header className="adl-top">
                    <button
                        type="button"
                        className="adl-burger"
                        onClick={() => setOpen(true)}
                        aria-label="Open menu"
                    >
                        <MenuIcon />
                    </button>

                    <div className="adl-title">
                        <h1>{page.title}</h1>
                        <p>{page.sub}</p>
                    </div>
                </header>

                <main className="adl-main">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;
