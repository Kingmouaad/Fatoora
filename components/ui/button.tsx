type Variant = "primary" | "ghost" | "soft" | "danger";

const VARIANTS: Record<Variant, string> = {
  // The main action is a piece of paper on the green desk.
  primary: "bg-paper text-[#0b2a1e] hover:bg-white",
  ghost: "border border-white/12 bg-white/3 text-ink hover:bg-white/6",
  soft: "border border-accent/40 bg-accent/10 text-mint hover:bg-accent/18",
  danger: "border border-white/10 text-danger hover:border-rose-500/30 hover:bg-rose-500/12",
};

/** The look of a button as a class, so links can share it without being buttons. */
export function buttonClass(variant: Variant): string {
  return `inline-flex items-center justify-center gap-2 rounded-[9px] px-4 py-2.5 text-[13.5px] max-sm:min-h-11 font-semibold whitespace-nowrap transition active:translate-y-px disabled:cursor-default disabled:opacity-60 ${VARIANTS[variant]}`;
}

type ButtonProps = React.ComponentProps<"button"> & { variant?: Variant };

export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${buttonClass(variant)} ${className}`} {...props} />;
}
