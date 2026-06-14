import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", icon: "🏠", label: "Dashboard" },
  { to: "/customers", icon: "👥", label: "Customers" },
  { to: "/campaigns", icon: "📢", label: "Campaigns" },
  { to: "/create-campaign", icon: "✨", label: "Create Campaign" },
  { to: "/ai-assistant", icon: "🤖", label: "AI Assistant" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-text">🍰 SweetCrumbs</div>
        <div className="sidebar-logo-sub">AI-Native Mini CRM</div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Navigation</div>

        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
          >
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-footer-text">SweetCrumbs v2.0</div>
      </div>
    </aside>
  );
}
