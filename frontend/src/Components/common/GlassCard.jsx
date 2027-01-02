export function GlassCard({
  children,
  className = "",
  hover = false,
  as: Component = "div",
  ...props
}) {
  return (
    <Component
      className={`min-w-0 max-w-full rounded-2xl border border-white/[0.08] bg-[#0d1429]/60 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-md ${
        hover
          ? "transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/35 hover:bg-[#0d1429]/75 hover:shadow-[0_16px_40px_rgba(34,211,238,0.12)]"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

export default GlassCard;