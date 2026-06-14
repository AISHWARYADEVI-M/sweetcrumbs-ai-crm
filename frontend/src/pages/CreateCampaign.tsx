import { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import { useToast, Toast } from "../components/Toast";
import ChannelBadge from "../components/ChannelBadge";

interface CampaignPreview {
  campaignName: string;
  message: string;
  channel: string;
  filter: {
    preference?: string | null;
    minSpend?: number | null;
    minLoyaltyScore?: number | null;
    inactiveDays?: number | null;
  };
  audienceSize: number;
  explanation: string;
}

const CHANNELS = [
  { value: "whatsapp", label: "WhatsApp", icon: "💬" },
  { value: "sms", label: "SMS", icon: "📱" },
  { value: "email", label: "Email", icon: "📧" },
  { value: "rcs", label: "RCS", icon: "✨" },
];

export default function CreateCampaign() {
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();

  // Mode: "ai" or "manual"
  const [mode, setMode] = useState<"ai" | "manual">("ai");

  // AI mode
  const [aiPrompt, setAiPrompt] = useState("");
  const [generatingAI, setGeneratingAI] = useState(false);
  const [preview, setPreview] = useState<CampaignPreview | null>(null);

  // Manual / editable fields
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [channel, setChannel] = useState("whatsapp");

  // Segment fields
  const [preference, setPreference] = useState("");
  const [minSpend, setMinSpend] = useState("");
  const [minLoyalty, setMinLoyalty] = useState("");
  const [inactiveDays, setInactiveDays] = useState("");

  const [audiencePreview, setAudiencePreview] = useState<number | null>(null);
  const [segmentExplanation, setSegmentExplanation] = useState("");
  const [previewingSegment, setPreviewingSegment] = useState(false);

  const [sending, setSending] = useState(false);

  const preferences = [
    "Vegan", "Gluten-Free", "Traditional Cakes", "Pastries",
    "Sugar-Free", "Cupcakes", "Birthday Cakes", "Keto Desserts",
  ];

  // ── AI Generation ──────────────────────────────────────
  const handleGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setGeneratingAI(true);
    setPreview(null);
    try {
      const res = await api.post("/campaign/ai-generate", { prompt: aiPrompt });
      const data: CampaignPreview = res.data;
      setPreview(data);
      // Populate editable fields
      setName(data.campaignName);
      setMessage(data.message);
      setChannel(data.channel || "whatsapp");
      setPreference(data.filter?.preference || "");
      setMinSpend(data.filter?.minSpend ? String(data.filter.minSpend) : "");
      setMinLoyalty(data.filter?.minLoyaltyScore ? String(data.filter.minLoyaltyScore) : "");
      setInactiveDays(data.filter?.inactiveDays ? String(data.filter.inactiveDays) : "");
      setAudiencePreview(data.audienceSize);
      setSegmentExplanation(data.explanation || "");
      addToast("Campaign generated! Review and adjust before sending.", "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "AI generation failed";
      addToast(msg, "error");
    } finally {
      setGeneratingAI(false);
    }
  };

  // ── Segment preview ────────────────────────────────────
  const handlePreviewSegment = async () => {
    setPreviewingSegment(true);
    try {
      const filter: Record<string, string | number> = {};
      if (preference) filter.preference = preference;
      if (minSpend) filter.minSpend = Number(minSpend);
      if (minLoyalty) filter.minLoyaltyScore = Number(minLoyalty);
      if (inactiveDays) filter.inactiveDays = Number(inactiveDays);

      const res = await api.post("/campaign/preview-segment", {
        prompt: `preference=${preference || "any"}, minSpend=${minSpend || 0}, loyaltyScore=${minLoyalty || 0}`,
      });
      setAudiencePreview(res.data.audienceSize);
    } catch (err) {
      console.error(err);
    } finally {
      setPreviewingSegment(false);
    }
  };

  // ── Send Campaign ──────────────────────────────────────
  const handleSend = async () => {
    if (!name.trim() || !message.trim()) {
      addToast("Campaign name and message are required", "error");
      return;
    }

    setSending(true);
    try {
      const filter: Record<string, string | number> = {};
      if (preference) filter.preference = preference;
      if (minSpend) filter.minSpend = Number(minSpend);
      if (minLoyalty) filter.minLoyaltyScore = Number(minLoyalty);
      if (inactiveDays) filter.inactiveDays = Number(inactiveDays);

      const res = await api.post("/campaign/send", {
        name,
        message,
        channel,
        filter,
      });

      addToast(
        `🚀 Campaign launched! Sending to ${res.data.audienceSize} customers.`,
        "success"
      );

      setTimeout(() => navigate("/campaigns"), 1500);
    } catch (err: unknown) {
      const errMsg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { error?: string } } }).response?.data?.error || "Failed to send campaign"
          : "Failed to send campaign";
      addToast(errMsg, "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page-body animate-fade-in" style={{ maxWidth: 840 }}>
      <Toast toasts={toasts} onRemove={removeToast} />

      {/* Mode toggle */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className={`btn ${mode === "ai" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setMode("ai")}
          >
            🤖 AI-Generated
          </button>
          <button
            className={`btn ${mode === "manual" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setMode("manual")}
          >
            ✏️ Build Manually
          </button>
        </div>
        <div style={{ fontSize: 13, color: "var(--gray-400)", marginTop: 8 }}>
          {mode === "ai"
            ? "Describe your campaign goal in plain English — AI will generate the name, message, and audience."
            : "Define your campaign name, message, and segment filters manually."}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Left: Config */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* AI prompt */}
          {mode === "ai" && (
            <div className="card">
              <div className="section-title" style={{ marginBottom: 12 }}>🤖 AI Campaign Generator</div>
              <label className="form-label">Describe your campaign</label>
              <textarea
                className="textarea"
                placeholder="e.g. Re-engage vegan customers who haven't ordered in 30 days with a special offer"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                rows={3}
              />
              <button
                className="btn btn-primary"
                style={{ marginTop: 10, width: "100%" }}
                onClick={handleGenerate}
                disabled={generatingAI || !aiPrompt.trim()}
              >
                {generatingAI ? (
                  <><span className="loading-spinner" /> Generating...</>
                ) : (
                  "✨ Generate Campaign"
                )}
              </button>

              {preview?.explanation && (
                <div style={{
                  marginTop: 12,
                  padding: 12,
                  background: "#fff7ed",
                  borderRadius: 8,
                  fontSize: 13,
                  color: "#9a3412",
                  lineHeight: 1.5,
                  border: "1px solid #fed7aa",
                }}>
                  💡 {preview.explanation}
                </div>
              )}
            </div>
          )}

          {/* Campaign details */}
          <div className="card">
            <div className="section-title" style={{ marginBottom: 12 }}>Campaign Details</div>

            <div style={{ marginBottom: 12 }}>
              <label className="form-label">Campaign Name *</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Vegan Summer Special" />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label className="form-label">Message *</label>
              <textarea
                className="textarea"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Hi {name}! We have something special for you 🍰"
                rows={3}
              />
              <div style={{ fontSize: 11, color: message.length > 160 ? "#dc2626" : "var(--gray-400)", marginTop: 4, textAlign: "right" }}>
                {message.length}/160
              </div>
            </div>

            <div>
              <label className="form-label">Channel</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {CHANNELS.map((ch) => (
                  <button
                    key={ch.value}
                    className={`btn btn-sm ${channel === ch.value ? "btn-primary" : "btn-secondary"}`}
                    onClick={() => setChannel(ch.value)}
                  >
                    {ch.icon} {ch.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Segment filters */}
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div className="section-title">Audience Segment</div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={handlePreviewSegment}
                disabled={previewingSegment}
              >
                {previewingSegment ? <span className="loading-spinner" /> : "👁️ Preview"}
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <label className="form-label">Preference</label>
                <select className="select" value={preference} onChange={(e) => setPreference(e.target.value)}>
                  <option value="">Any</option>
                  {preferences.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Min Spend (₹)</label>
                <input className="input" type="number" value={minSpend} onChange={(e) => setMinSpend(e.target.value)} placeholder="e.g. 5000" />
              </div>
              <div>
                <label className="form-label">Min Loyalty Score</label>
                <input className="input" type="number" value={minLoyalty} onChange={(e) => setMinLoyalty(e.target.value)} placeholder="e.g. 50" />
              </div>
              <div>
                <label className="form-label">Inactive Days</label>
                <input className="input" type="number" value={inactiveDays} onChange={(e) => setInactiveDays(e.target.value)} placeholder="e.g. 30" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Preview & Send */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Audience size */}
          <div className="card" style={{ textAlign: "center", padding: 28 }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: "var(--brand-500)" }}>
              {audiencePreview !== null ? audiencePreview.toLocaleString() : "—"}
            </div>
            <div style={{ fontSize: 14, color: "var(--gray-500)", marginTop: 4 }}>estimated audience</div>
            {segmentExplanation && (
              <div style={{ fontSize: 12.5, color: "var(--gray-400)", marginTop: 12, lineHeight: 1.5 }}>
                {segmentExplanation}
              </div>
            )}
          </div>

          {/* Message preview */}
          <div className="card">
            <div className="section-title" style={{ marginBottom: 12 }}>Message Preview</div>
            <div style={{
              background: "#f3f4f6",
              borderRadius: 12,
              padding: 16,
              fontSize: 14,
              lineHeight: 1.6,
              color: "var(--gray-700)",
              minHeight: 80,
              borderBottomLeftRadius: 4,
            }}>
              {message || <span style={{ color: "var(--gray-300)" }}>Your message will appear here...</span>}
            </div>
            {channel && (
              <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 12, color: "var(--gray-400)" }}>Sending via</span>
                <ChannelBadge channel={channel} />
              </div>
            )}
          </div>

          {/* Summary */}
          {name && (
            <div className="card" style={{ background: "#fff7ed", border: "1px solid #fed7aa" }}>
              <div className="section-title" style={{ marginBottom: 10, color: "#9a3412" }}>Campaign Summary</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--gray-500)" }}>Name</span>
                  <span style={{ fontWeight: 600 }}>{name}</span>
                </div>
                {preference && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--gray-500)" }}>Preference</span>
                    <span style={{ fontWeight: 600 }}>{preference}</span>
                  </div>
                )}
                {minSpend && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--gray-500)" }}>Min Spend</span>
                    <span style={{ fontWeight: 600 }}>₹{Number(minSpend).toLocaleString()}</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--gray-500)" }}>Channel</span>
                  <span style={{ fontWeight: 600 }}>{channel}</span>
                </div>
                {audiencePreview !== null && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--gray-500)" }}>Audience</span>
                    <span style={{ fontWeight: 600 }}>{audiencePreview.toLocaleString()} customers</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <button
            className="btn btn-primary"
            style={{ width: "100%", padding: "14px 20px", fontSize: 15, justifyContent: "center" }}
            onClick={handleSend}
            disabled={sending || !name.trim() || !message.trim()}
          >
            {sending ? (
              <><span className="loading-spinner" /> Launching...</>
            ) : (
              "🚀 Launch Campaign"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
