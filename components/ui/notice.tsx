type NoticeProps = { tone?: "info" | "error"; children: React.ReactNode };

export function Notice({ tone = "info", children }: NoticeProps) {
  const colors =
    tone === "error"
      ? "border-rose-500/30 bg-rose-500/10 text-danger"
      : "border-accent/20 bg-accent/8 text-mint";
  return (
    <div role={tone === "error" ? "alert" : undefined} className={`rounded-[10px] border px-3.5 py-3 text-[13px] ${colors}`}>
      {children}
    </div>
  );
}
