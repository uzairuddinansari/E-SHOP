import { useEffect, useState } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

const STATUS_COLORS = {
  Pending: { bg: "#fef3c7", color: "#b45309" },
  InProgress: { bg: "#dbeafe", color: "#1d4ed8" },
  Completed: { bg: "#dcfce7", color: "#15803d" },
};

function groupProducts(products = []) {
  const map = new Map();
  products.forEach((p) => {
    if (!p || !p._id) return;
    if (map.has(p._id)) map.get(p._id).qty += 1;
    else map.set(p._id, { ...p, qty: 1 });
  });
  return [...map.values()];
}

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    getOrders();
  }, []);

  const getOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get("/get/order");
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await api.put(`/update/order/${orderId}`, { status: newStatus });
      const newOrder = res.data;

      setOrders((oldList) =>
        oldList.map((order) => (order._id === orderId ? newOrder : order))
      );
      toast.success(`Order status updated to ${newStatus}`);
    } catch (err) {
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <p style={{ padding: "40px 0", textAlign: "center", color: "var(--ink-2)" }}>Loading orders…</p>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {orders.length === 0 ? (
        <div style={{
          padding: 36,
          textAlign: "center",
          background: "var(--paper)",
          border: "1px solid var(--line)",
          borderRadius: 16,
          color: "var(--ink-2)"
        }}>
          No orders yet.
        </div>
      ) : (
        orders.map((order) => {
          const grouped = groupProducts(order.products);
          const badge = STATUS_COLORS[order.status] || { bg: "#f3f4f6", color: "#374151" };

          return (
            <div
              key={order._id}
              style={{
                background: "var(--paper)",
                border: "1px solid var(--line)",
                borderRadius: 16,
                padding: 20,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <strong style={{ fontSize: 15 }}>Order #{order._id}</strong>
                  <div style={{ fontSize: 13, color: "var(--ink-2)" }}>
                    {order.userEmail}
                    {order.fullName ? ` · ${order.fullName}` : ""}
                    {order.phone ? ` · ${order.phone}` : ""}
                  </div>
                  {(order.address || order.city) && (
                    <div style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 2 }}>
                      {[order.address, order.city, order.paymentMethod].filter(Boolean).join(" · ")}
                    </div>
                  )}
                </div>

                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 999,
                    fontSize: 13,
                    fontWeight: 600,
                    background: badge.bg,
                    color: badge.color,
                  }}
                >
                  {order.status}
                </span>
              </div>

              <div style={{ borderTop: "1px solid var(--line)", paddingTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                {grouped.map((product) => (
                  <div key={product._id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 8,
                        background: product.bgColor || "#f3f0ff",
                        display: "grid",
                        placeItems: "center",
                        overflow: "hidden",
                        flex: "none",
                      }}
                    >
                      {product.image && (
                        <img
                          src={product.image}
                          alt={product.name}
                          style={{ width: "100%", height: "100%", objectFit: "contain", padding: 3 }}
                        />
                      )}
                    </span>
                    <span style={{ flex: 1, fontWeight: 500 }}>{product.name}</span>
                    <span style={{ fontSize: 13, color: "var(--ink-2)" }}>×{product.qty}</span>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>
                      Rs. {Number(product.price * product.qty).toLocaleString("en-PK")}
                    </span>
                  </div>
                ))}
              </div>

              <div style={{
                borderTop: "1px solid var(--line)",
                paddingTop: 12,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10,
              }}>
                <strong style={{ fontSize: 16 }}>
                  Total: Rs. {Number(order.price || 0).toLocaleString("en-PK")}
                </strong>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <label
                    htmlFor={`status-${order._id}`}
                    style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-2)" }}
                  >
                    Status:
                  </label>
                  <select
                    id={`status-${order._id}`}
                    value={order.status}
                    disabled={updatingId === order._id}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 10,
                      border: "1.5px solid var(--line)",
                      background: "var(--paper)",
                      color: "var(--ink)",
                      font: "inherit",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: updatingId === order._id ? "not-allowed" : "pointer",
                    }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="InProgress">InProgress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default AdminOrders;
