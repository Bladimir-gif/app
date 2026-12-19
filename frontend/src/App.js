import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "sonner";

import { AuthProvider, useAuth } from "./lib/auth";
import { CartProvider } from "./lib/cart";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Dinners from "./pages/Dinners";
import Raffles from "./pages/Raffles";
import Loyalty from "./pages/Loyalty";

import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminOrders from "./pages/admin/Orders";
import AdminInventory from "./pages/admin/Inventory";
import AdminMenu from "./pages/admin/Menu";
import AdminLoyaltyPage from "./pages/admin/LoyaltyAdmin";
import AdminRaffles from "./pages/admin/RafflesAdmin";

function RequireAdmin({ children }) {
  const { user, ready } = useAuth();
  const loc = useLocation();
  if (!ready) {
    return <div className="min-h-screen grid place-items-center text-leonel-slate">Cargando…</div>;
  }
  if (!user) {
    return <Navigate to="/admin/login" state={{ from: loc.pathname }} replace />;
  }
  return children;
}

export default function App() {
  return (
    <div className="App">
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Toaster position="top-right" richColors closeButton />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/cenas" element={<Dinners />} />
              <Route path="/tienda" element={<Shop />} />
              <Route path="/rifas" element={<Raffles />} />
              <Route path="/lealtad" element={<Loyalty />} />

              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
              <Route path="/admin/pedidos" element={<RequireAdmin><AdminOrders /></RequireAdmin>} />
              <Route path="/admin/cenas" element={<RequireAdmin><AdminMenu /></RequireAdmin>} />
              <Route path="/admin/inventario" element={<RequireAdmin><AdminInventory /></RequireAdmin>} />
              <Route path="/admin/lealtad" element={<RequireAdmin><AdminLoyaltyPage /></RequireAdmin>} />
              <Route path="/admin/rifas" element={<RequireAdmin><AdminRaffles /></RequireAdmin>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </div>
  );
}
