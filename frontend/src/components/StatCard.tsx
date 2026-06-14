interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  sub?: string;
  iconBg?: string;
  trend?: number; // positive = up, negative = down
}

export default function StatCard({ icon, label, value, sub, iconBg = "#fef3e2", trend }: StatCardProps) {
  return (
    <div className="stat-card animate-fade-in">
      <div className="stat-icon" style={{ background: iconBg }}>
        {icon}
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {(sub || trend !== undefined) && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
          {trend !== undefined && (
            <span style={{
              fontSize: 12,
              fontWeight: 600,
              color: trend >= 0 ? "#059669" : "#dc2626",
              background: trend >= 0 ? "#d1fae5" : "#fee2e2",
              padding: "2px 6px",
              borderRadius: 4,
            }}>
              {trend >= 0 ? "↑" : "↓"} {Math.abs(trend)}%
            </span>
          )}
          {sub && <span style={{ fontSize: 12, color: "var(--gray-400)" }}>{sub}</span>}
        </div>
      )}
    </div>
  );
}
