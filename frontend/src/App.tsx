import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";

import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Campaigns from "./pages/Campaigns";
import CreateCampaign from "./pages/CreateCampaign";
import AIAssistant from "./pages/AIAssistant";

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Dashboard", subtitle: "Overview of your CRM activity" },
  "/customers": { title: "Customers", subtitle: "Browse and search your audience" },
  "/campaigns": { title: "Campaigns", subtitle: "Live campaign performance" },
  "/create-campaign": { title: "Create Campaign", subtitle: "Build and launch a new campaign" },
  "/ai-assistant": { title: "AI Assistant", subtitle: "Powered by Llama 3" },
};

function Layout({ path, children }: { path: string; children: React.ReactNode }) {
  const meta = PAGE_TITLES[path] || { title: "SweetCrumbs", subtitle: "" };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div>
            <div className="page-title">{meta.title}</div>
            <div className="page-subtitle">{meta.subtitle}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #e35228, #f97316)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 15,
            }}>
              🍰
            </div>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          <Layout path="/">
            <Dashboard />
          </Layout>
        } />
        <Route path="/customers" element={
          <Layout path="/customers">
            <Customers />
          </Layout>
        } />
        <Route path="/campaigns" element={
          <Layout path="/campaigns">
            <Campaigns />
          </Layout>
        } />
        <Route path="/create-campaign" element={
          <Layout path="/create-campaign">
            <CreateCampaign />
          </Layout>
        } />
        <Route path="/ai-assistant" element={
          <Layout path="/ai-assistant">
            <AIAssistant />
          </Layout>
        } />
      </Routes>
    </BrowserRouter>
  );
}
