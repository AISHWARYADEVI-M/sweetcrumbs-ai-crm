import { useEffect, useState, useCallback } from "react";
import api from "../services/api";

interface Customer {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  preference: string;
  totalSpend: number;
  loyaltyScore: number;
  city?: string;
  lastOrderDate?: string;
  tags?: string[];
}

const PREFERENCE_COLORS: Record<string, string> = {
  "Vegan": "#d1fae5",
  "Gluten-Free": "#dbeafe",
  "Traditional Cakes": "#fce7f3",
  "Pastries": "#fff7ed",
  "Sugar-Free": "#f3e8ff",
  "Cupcakes": "#fef9c3",
  "Birthday Cakes": "#fee2e2",
  "Keto Desserts": "#e0f2fe",
};

function LoyaltyBar({ score }: { score: number }) {
  const color = score >= 75 ? "#059669" : score >= 40 ? "#f59e0b" : "#ef4444";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div className="progress-bar" style={{ width: 64, flexShrink: 0 }}>
        <div className="progress-fill" style={{ width: `${score}%`, background: color }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, color }}>{score}</span>
    </div>
  );
}

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [preference, setPreference] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const LIMIT = 25;

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: LIMIT };
      if (search) params.search = search;
      if (preference) params.preference = preference;

      const res = await api.get("/customers", { params });
      setCustomers(res.data.customers);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, preference, page]);

  useEffect(() => {
    setPage(1);
  }, [search, preference]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const preferences = [
    "Vegan", "Gluten-Free", "Traditional Cakes", "Pastries",
    "Sugar-Free", "Cupcakes", "Birthday Cakes", "Keto Desserts",
  ];

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="page-body animate-fade-in">
      {/* Header filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <input
              className="input"
              placeholder="🔍  Search by name, email or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="select"
            style={{ width: 180 }}
            value={preference}
            onChange={(e) => setPreference(e.target.value)}
          >
            <option value="">All Preferences</option>
            {preferences.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <div style={{ fontSize: 13, color: "var(--gray-400)", whiteSpace: "nowrap" }}>
            {total.toLocaleString()} customers
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 32 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{ display: "flex", gap: 16, marginBottom: 14 }}>
                <div className="skeleton" style={{ flex: 2, height: 16 }} />
                <div className="skeleton" style={{ flex: 1, height: 16 }} />
                <div className="skeleton" style={{ flex: 1, height: 16 }} />
                <div className="skeleton" style={{ flex: 1, height: 16 }} />
                <div className="skeleton" style={{ flex: 1, height: 16 }} />
              </div>
            ))}
          </div>
        ) : customers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <div className="empty-state-text">No customers found</div>
            <div className="empty-state-sub">Try adjusting your search or filters</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Preference</th>
                <th>City</th>
                <th>Total Spend</th>
                <th>Loyalty</th>
                <th>Last Order</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c._id}>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--gray-900)" }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: "var(--gray-400)", marginTop: 2 }}>{c.email}</div>
                  </td>
                  <td>
                    {c.preference && (
                      <span
                        className="badge"
                        style={{
                          background: PREFERENCE_COLORS[c.preference] || "#f3f4f6",
                          color: "var(--gray-700)",
                          border: "none",
                        }}
                      >
                        {c.preference}
                      </span>
                    )}
                  </td>
                  <td style={{ color: "var(--gray-600)" }}>{c.city || "—"}</td>
                  <td>
                    <span style={{ fontWeight: 700, color: "var(--gray-900)" }}>
                      ₹{c.totalSpend.toLocaleString()}
                    </span>
                    {c.tags?.includes("VIP") && (
                      <span
                        className="badge"
                        style={{ marginLeft: 6, background: "#fef3c7", color: "#92400e", border: "none" }}
                      >
                        ⭐ VIP
                      </span>
                    )}
                  </td>
                  <td><LoyaltyBar score={c.loyaltyScore} /></td>
                  <td style={{ fontSize: 12, color: "var(--gray-400)" }}>
                    {c.lastOrderDate
                      ? new Date(c.lastOrderDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div
            style={{
              padding: "12px 16px",
              borderTop: "1px solid var(--border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontSize: 12, color: "var(--gray-400)" }}>
              Page {page} of {totalPages}
            </span>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                ← Prev
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
