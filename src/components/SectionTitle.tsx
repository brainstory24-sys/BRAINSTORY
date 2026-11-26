type SectionTitleProps = {
  title: React.ReactNode;
  /** Small label above the title. */
  eyebrow?: string;
  /** Use on dark (navy) backgrounds. */
  light?: boolean;
  /** `lg` for the lead section of a page, `md` for the rest. */
  size?: "lg" | "md";
  className?: string;
  /** Optional short description under the title. */
  children?: React.ReactNode;
};

/**
 * Shared public section heading and optional description.
 */
export default function SectionTitle({
  title,
  eyebrow,
  light = false,
  size = "lg",
  className = "",
  children,
}: SectionTitleProps) {
  return (
    <div className={className}>
      {eyebrow ? (
        <p
          className={`text-xs font-bold uppercase tracking-wider ${
            light ? "text-emerald-300" : "text-accent"
          }`}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={`${eyebrow ? "mt-2" : ""} font-extrabold leading-[1.1] tracking-tight ${
          size === "lg" ? "text-4xl md:text-5xl" : "text-3xl md:text-4xl"
        }`}
      >
        {title}
      </h2>
      {children ? (
        <p
          className={`mt-5 max-w-[560px] leading-relaxed ${
            light ? "text-slate-300" : "text-slate-600 dark:text-slate-300"
          }`}
        >
          {children}
        </p>
      ) : null}
    </div>
  );
}
