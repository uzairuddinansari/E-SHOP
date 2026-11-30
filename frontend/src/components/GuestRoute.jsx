import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../api/axios";
import "../../public/stylesheets/Protected.css"

function GuestRoute() {
    const [auth, setAuth] = useState(null);

    useEffect(() => {
        api.get("/users/check-auth", { skipToast: true })
        .then(() => setAuth(true))
        .catch(() => setAuth(false));
    }, []);

    if (auth === null) return  <div className="auth-loading">
            <div className="loader"></div>
            <p>Verifying it's you Access</p>
        </div>;

    return auth ? <Navigate to="/Profile" replace /> : <Outlet />;
}

export default GuestRoute;