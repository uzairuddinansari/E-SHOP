import { Routes, Route } from "react-router-dom";
import Singup from "./pages/Signup";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import Profile from "./pages/Profile";
import { Toaster } from "react-hot-toast";
import Guestroute from "./components/GuestRoute"
import AdminPanel from "./pages/AdminHome";
import AdminLogin from "./pages/AdminLogin";
import Admincheck from "./components/Admincheck";
import Cart from "./pages/Cart";
import AdminLayout from "./pages/AdminLayout";
import AddProduct from "./pages/AddProduct";
import AllEmail from "./pages/AllEmail";

function App() {
    return (
        <>
            <Toaster position="top-right" />

            <Routes>
                 <Route element={<Guestroute />}>
                     <Route path="/" element={<Login />} />
                     <Route path="/Signup" element={<Singup />} />
                 </Route>

                <Route element={<ProtectedRoute route="/users/check-auth" redirect="/"/>}>
                    <Route path="/Profile" element={<Profile />} />
                    <Route path="/cart" element={<Cart />} />
                </Route>

                <Route element={<ProtectedRoute route="/owners/check/Admin" redirect="/login/admin" />}>
                   <Route path="/AdminPanel" element={<AdminLayout />}>
                    <Route index element={<AdminPanel />} />
                     <Route path="add-product" element={<AddProduct />} />
                    <Route path="all-emails" element={<AllEmail />} />
                </Route>
               </Route>

                

                <Route element={<Admincheck />}> 
                  <Route path="/login/Admin" element={<AdminLogin />} />
                </Route>
            </Routes>
        </>
    );
}

export default App;