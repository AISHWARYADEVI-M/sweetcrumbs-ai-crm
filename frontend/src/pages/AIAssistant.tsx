import { useState, useRef, useEffect } from "react";
import api from "../services/api";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Which customer segment should I target this weekend?",
  "Write me a win-back campaign for inactive customers",
  "Who are our highest-value vegan customers?",
  "Suggest a festive campaign idea for Birthday Cakes lovers",
  "What's a good re-engagement strategy for customers inactive 60 days?",
  "Generate a message for our Keto Dessert customers",
];

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your SweetCrumbs AI assistant 🍰\n\nI can help you with campaign ideas, audience segmentation, message copy, and marketing strategy. What would you like to explore today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.post("/ai/chat", { message: text });
      const assistantMsg: Message = {
        role: "assistant",
        content: res.data.reply,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I'm having trouble connecting right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="page-body animate-fade-in" style={{ maxWidth: 780 }}>
      {/* Suggestions */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ marginBottom: 10 }}>
          <div className="section-title">✨ Quick Prompts</div>
          <div className="section-sub">Click any prompt to get started</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              className="btn btn-secondary btn-sm"
              onClick={() => sendMessage(s)}
              style={{ fontSize: 12.5 }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Chat window */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{
          padding: "14px 20px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}>
          <div style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #e35228, #f97316)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
          }}>
            🤖
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>SweetCrumbs AI</div>
            <div style={{ fontSize: 11.5, color: "#22c55e", display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
              Online
            </div>
          </div>
        </div>

        <div className="chat-messages" style={{ height: 460 }}>
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`chat-bubble ${msg.role} animate-fade-in`}
            >
              {msg.content}
            </div>
          ))}

          {loading && (
            <div className="chat-bubble assistant" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <div style={{ display: "flex", gap: 4 }}>
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      background: "var(--gray-400)",
                      animation: `pulse-dot 1.2s ${i * 0.2}s infinite`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-row">
          <input
            className="input"
            style={{ flex: 1 }}
            placeholder="Ask me anything about your campaigns or customers..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
          />
          <button
            className="btn btn-primary"
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
          >
            {loading ? <span className="loading-spinner" /> : "Send →"}
          </button>
        </div>
      </div>
    </div>
  );
}
