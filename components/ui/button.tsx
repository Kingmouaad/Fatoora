type Variant = "primary" | "ghost" | "soft" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary:
    "brand-gradient text-white shadow-[0_4px_16px_rgba(124,108,246,.35)] hover:shadow-[0_6px_22px_rgba(124,108,246,.5)]",
  ghost: "border border-white/12 bg-white/3 text-[#dcdce2] hover:bg-white/6",
  soft: "border border-violet-500/40 bg-violet-500/10 text-lilac hover:bg-violet-500/18",
  danger: "border border-white/10 text-danger hover:border-rose-500/30 hover:bg-rose-500/12",
};

/** The look of a button as a class, so links can share it without being buttons. */
export function buttonClass(variant: Variant): string {
  return `inline-flex items-center justify-center gap-2 rounded-[9px] px-4 py-2.5 text-[13.5px] font-semibold whitespace-nowrap transition disabled:cursor-default disabled:opacity-60 ${VARIANTS[variant]}`;
}

type ButtonProps = React.ComponentProps<"button"> & { variant?: Variant };

export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${buttonClass(variant)} ${className}`} {...props} />;
}
