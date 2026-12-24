export function Logo() {
  return (
    <div className="flex items-center gap-[11px]">
      <div className="brand-gradient flex size-[30px] items-center justify-center rounded-[9px] text-base font-bold text-white shadow-[0_4px_14px_rgba(124,108,246,.4)]">
        F
      </div>
      <div>
        <div className="text-[15.5px] font-bold tracking-tight">Fatoora</div>
        <div className="mt-px text-[11px] text-faint">
          <span lang="ar">فاتورة</span> · ANAE
        </div>
      </div>
    </div>
  );
}
