import { useEffect, useState, useCallback } from "react";
import api from "../services/api";
import StatusBadge from "../components/StatusBadge";
import ChannelBadge from "../components/ChannelBadge";

interface CampaignStats {
  sent: number;
  delivered: number;
  failed: number;
  opened: number;
  clicked: number;
  read: number;
}

interface Campaign {
  id: string;
  name: string;
  message: string;
  channel: string;
  audienceSize: number;
  status: string;
  stats: CampaignStats;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  createdAt: string;
}

function RateBar({ value, color }: { value: number; color: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div className="progress-bar" style={{ width: 60, flexShrink: 0 }}>
        <div className="progress-fill" style={{ width: `${Math.min(100, value)}%`, background: color }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--gray-700)", minWidth: 36 }}>{value}%</span>
    </div>
  );
}

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Campaign | null>(null);

  const fetchCampaigns = useCallback(async () => {
    try {
      const res = await api.get("/analytics/campaigns");
      setCampaigns(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCampaigns();
    const interval = setInterval(fetchCampaigns, 4000);
    return () => clearInterval(interval);
  }, [fetchCampaigns]);

  return (
    <div className="page-body animate-fade-in">
      {/* Detail panel */}
      {selected && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
            zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center",
          }}
          onClick={() => setSelected(null)}
        >
          <div
            className="card animate-fade-in"
            style={{ width: 520, maxHeight: "80vh", overflowY: "auto", padding: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 17 }}>{selected.name}</div>
                <div style={{ fontSize: 12, color: "var(--gray-400)", marginTop: 2 }}>
                  {new Date(selected.createdAt).toLocaleString("en-IN")}
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>✕</button>
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <StatusBadge status={selected.status} />
              <ChannelBadge channel={selected.channel} />
            </div>

            <div className="card-sm" style={{ marginBottom: 16, background: "#fafafa" }}>
              <div style={{ fontSize: 12, color: "var(--gray-400)", marginBottom: 4 }}>Message</div>
              <div style={{ fontSize: 14, color: "var(--gray-800)", lineHeight: 1.5 }}>{selected.message}</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              {[
                { label: "Audience", value: selected.audienceSize.toLocaleString(), icon: "👥" },
                { label: "Sent", value: selected.stats.sent.toLocaleString(), icon: "📤" },
                { label: "Delivered", value: selected.stats.delivered.toLocaleString(), icon: "📬" },
                { label: "Opened", value: selected.stats.opened.toLocaleString(), icon: "👁️" },
                { label: "Clicked", value: selected.stats.clicked.toLocaleString(), icon: "🖱️" },
                { label: "Failed", value: selected.stats.failed.toLocaleString(), icon: "❌" },
              ].map((s) => (
                <div key={s.label} className="card-sm" style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 18 }}>{s.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 20, marginTop: 4 }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: "var(--gray-400)" }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Delivery Rate", value: selected.deliveryRate, color: "#059669" },
                { label: "Open Rate", value: selected.openRate, color: "#0284c7" },
                { label: "Click Rate", value: selected.clickRate, color: "#7c3aed" },
              ].map((r) => (
                <div key={r.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 13, color: "var(--gray-600)" }}>{r.label}</span>
                  <RateBar value={r.value} color={r.color} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{
          padding: "16px 20px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}>
          <div>
            <div className="section-title">All Campaigns</div>
            <div className="section-sub">{campaigns.length} campaigns total</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--gray-400)" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
            Live
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 32 }}>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{ display: "flex", gap: 16, marginBottom: 14 }}>
                <div className="skeleton" style={{ flex: 2, height: 16 }} />
                <div className="skeleton" style={{ flex: 1, height: 16 }} />
                <div className="skeleton" style={{ flex: 1, height: 16 }} />
                <div className="skeleton" style={{ flex: 1, height: 16 }} />
              </div>
            ))}
          </div>
        ) : campaigns.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📢</div>
            <div className="empty-state-text">No campaigns yet</div>
            <div className="empty-state-sub">Create your first campaign using the Campaign Creator</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Channel</th>
                <th>Status</th>
                <th>Audience</th>
                <th>Sent</th>
                <th>Delivery</th>
                <th>Open Rate</th>
                <th>Click Rate</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id} style={{ cursor: "pointer" }} onClick={() => setSelected(c)}>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--gray-900)", maxWidth: 200 }}>
                      {c.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--gray-400)", marginTop: 2, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {c.message}
                    </div>
                  </td>
                  <td><ChannelBadge channel={c.channel} /></td>
                  <td><StatusBadge status={c.status} /></td>
                  <td style={{ fontWeight: 600 }}>{c.audienceSize.toLocaleString()}</td>
                  <td style={{ fontWeight: 600 }}>{c.stats.sent.toLocaleString()}</td>
                  <td><RateBar value={c.deliveryRate} color="#059669" /></td>
                  <td><RateBar value={c.openRate} color="#0284c7" /></td>
                  <td><RateBar value={c.clickRate} color="#7c3aed" /></td>
                  <td style={{ fontSize: 12, color: "var(--gray-400)" }}>
                    {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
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
