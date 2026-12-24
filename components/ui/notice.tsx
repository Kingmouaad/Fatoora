type NoticeProps = { tone?: "info" | "error"; children: React.ReactNode };

export function Notice({ tone = "info", children }: NoticeProps) {
  const colors =
    tone === "error"
      ? "border-rose-500/30 bg-rose-500/10 text-danger"
      : "border-violet-500/20 bg-violet-500/8 text-lilac";
  return (
    <div role={tone === "error" ? "alert" : undefined} className={`rounded-[10px] border px-3.5 py-3 text-[13px] ${colors}`}>
      {children}
    </div>
  );
}
