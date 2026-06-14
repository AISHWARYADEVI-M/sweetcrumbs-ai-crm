const CHANNEL_CONFIG: Record<string, { label: string; icon: string }> = {
  whatsapp: { label: "WhatsApp", icon: "💬" },
  sms: { label: "SMS", icon: "📱" },
  email: { label: "Email", icon: "📧" },
  rcs: { label: "RCS", icon: "✨" },
};

export default function ChannelBadge({ channel }: { channel: string }) {
  const config = CHANNEL_CONFIG[channel] || { label: channel, icon: "📨" };

  return (
    <span className={`channel-icon channel-${channel}`}>
      {config.icon} {config.label}
    </span>
  );
}
