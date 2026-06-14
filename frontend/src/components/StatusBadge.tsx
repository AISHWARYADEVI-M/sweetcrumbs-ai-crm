const STATUS_CONFIG: Record<string, { label: string; icon: string }> = {
  processing: { label: "Processing", icon: "⏳" },
  completed: { label: "Completed", icon: "✅" },
  failed: { label: "Failed", icon: "❌" },
  draft: { label: "Draft", icon: "📝" },
};

export default function StatusBadge({ status }: { status: string }) {
  const config = STATUS_CONFIG[status] || { label: status, icon: "•" };

  return (
    <span className={`badge status-${status}`}>
      {config.icon} {config.label}
    </span>
  );
}
