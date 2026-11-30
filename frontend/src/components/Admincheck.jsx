import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../api/axios";
import "../../public/stylesheets/Protected.css"

function AdminCheck() {
    const [auth, setAuth] = useState(null);

    useEffect(() => {
        api.get("/owners/check/Admin", { skipToast: true })
        .then(() => setAuth(true))
        .catch(() => setAuth(false));
    }, []);

    if (auth === null) {
    return (
        <div className="auth-loading">
            <div className="loader"></div>
            <p>Verifying Admin Access</p>
        </div>
    );
    }

    return auth ? <Navigate to="/AdminPanel" replace /> : <Outlet />;
}

export default AdminCheck;