import { useEffect, useState, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import api from "../services/api";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import ChannelBadge from "../components/ChannelBadge";

interface Overview {
  totalCustomers: number;
  totalRevenue: number;
  totalCampaigns: number;
  activeCampaigns: number;
  avgDeliveryRate: number;
  aggregatedStats: { sent: number; delivered: number; opened: number; clicked: number; failed: number };
  preferenceBreakdown: { _id: string; count: number }[];
  recentCampaigns: {
    id: string;
    name: string;
    status: string;
    sent: number;
    delivered: number;
    channel: string;
    createdAt: string;
  }[];
}

const PIE_COLORS = ["#e35228", "#f97316", "#fb923c", "#fdba74", "#fcd34d", "#86efac", "#67e8f9", "#a78bfa"];

function fmt(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

export default function Dashboard() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = useCallback(async () => {
    try {
      const res = await api.get("/analytics/overview");
      setOverview(res.data);
    } catch (err) {
      console.error("Overview fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
    const interval = setInterval(fetchOverview, 5000);
    return () => clearInterval(interval);
  }, [fetchOverview]);

  if (loading) {
    return (
      <div className="page-body">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="stat-card">
              <div className="skeleton" style={{ width: 40, height: 40, marginBottom: 12 }} />
              <div className="skeleton" style={{ width: "60%", height: 28, marginBottom: 6 }} />
              <div className="skeleton" style={{ width: "80%", height: 14 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!overview) return null;

  const pieData = overview.preferenceBreakdown.map((p) => ({
    name: p._id || "Other",
    value: p.count,
  }));

  const deliveryChartData = overview.recentCampaigns.map((c) => ({
    name: c.name.length > 16 ? c.name.slice(0, 14) + "…" : c.name,
    sent: c.sent,
    delivered: c.delivered,
  })).reverse();

  return (
    <div className="page-body animate-fade-in">
      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard
          icon="👥"
          label="Total Customers"
          value={overview.totalCustomers.toLocaleString()}
          iconBg="#fff0e8"
        />
        <StatCard
          icon="💰"
          label="Total Revenue"
          value={fmt(overview.totalRevenue)}
          iconBg="#f0fdf4"
        />
        <StatCard
          icon="📢"
          label="Campaigns Sent"
          value={overview.totalCampaigns}
          sub={overview.activeCampaigns > 0 ? `${overview.activeCampaigns} active` : undefined}
          iconBg="#eff6ff"
        />
        <StatCard
          icon="📬"
          label="Avg Delivery Rate"
          value={`${overview.avgDeliveryRate}%`}
          iconBg="#fdf4ff"
        />
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16, marginBottom: 24 }}>
        {/* Campaign delivery bar chart */}
        <div className="card">
          <div style={{ marginBottom: 16 }}>
            <div className="section-title">Campaign Performance</div>
            <div className="section-sub">Last {deliveryChartData.length} campaigns — sent vs delivered</div>
          </div>
          {deliveryChartData.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📊</div>
              <div className="empty-state-text">No campaigns yet</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={deliveryChartData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }}
                />
                <Bar dataKey="sent" fill="#e35228" radius={[4, 4, 0, 0]} name="Sent" />
                <Bar dataKey="delivered" fill="#f97316" radius={[4, 4, 0, 0]} name="Delivered" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Preference pie */}
        <div className="card">
          <div style={{ marginBottom: 16 }}>
            <div className="section-title">Audience Segments</div>
            <div className="section-sub">Customer preference breakdown</div>
          </div>
          {pieData.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🎂</div>
              <div className="empty-state-text">No data</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Aggregate stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "Total Sent", value: overview.aggregatedStats.sent, color: "#e35228", bg: "#fff0e8" },
          { label: "Delivered", value: overview.aggregatedStats.delivered, color: "#059669", bg: "#f0fdf4" },
          { label: "Opened", value: overview.aggregatedStats.opened, color: "#0284c7", bg: "#f0f9ff" },
          { label: "Clicked", value: overview.aggregatedStats.clicked, color: "#7c3aed", bg: "#faf5ff" },
          { label: "Failed", value: overview.aggregatedStats.failed, color: "#dc2626", bg: "#fef2f2" },
        ].map((s) => (
          <div key={s.label} className="card-sm" style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value.toLocaleString()}</div>
            <div style={{ fontSize: 12, color: "var(--gray-500)", marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent campaigns */}
      <div className="card">
        <div style={{ marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div className="section-title">Recent Campaigns</div>
            <div className="section-sub">Last 7 campaigns with live stats</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--gray-400)" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", display: "inline-block", animation: "pulse-dot 2s infinite" }} />
            Auto-refreshing
          </div>
        </div>

        {overview.recentCampaigns.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🚀</div>
            <div className="empty-state-text">No campaigns yet</div>
            <div className="empty-state-sub">Create your first campaign to get started</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Channel</th>
                <th>Status</th>
                <th>Sent</th>
                <th>Delivered</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {overview.recentCampaigns.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--gray-900)", fontSize: 13.5 }}>{c.name}</div>
                  </td>
                  <td><ChannelBadge channel={c.channel} /></td>
                  <td><StatusBadge status={c.status} /></td>
                  <td style={{ fontWeight: 600 }}>{c.sent.toLocaleString()}</td>
                  <td style={{ fontWeight: 600 }}>{c.delivered.toLocaleString()}</td>
                  <td style={{ color: "var(--gray-400)", fontSize: 12 }}>
                    {new Date(c.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
