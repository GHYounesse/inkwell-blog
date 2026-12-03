type Props = {
  /** "horizontal" = icon + wordmark, "full" = icon + wordmark + tagline */
  variant?: "horizontal" | "full";
  height?: number;
};

/**
 * Inkwell logo. Renders both colour variants and lets CSS (see components.css)
 * show the right one for the active theme, so there is no flash on theme change.
 */
export default function Logo({ variant = "horizontal", height = 36 }: Props) {
  const base = variant === "full" ? "/logo-full" : "/logo-horizontal";

  return (
    <span className="logo">
      <img className="logo-light" src={`${base}.png`} alt="Inkwell" height={height} />
      <img
        className="logo-dark"
        src={`${base}-dark.png`}
        alt="Inkwell"
        height={height}
      />
    </span>
  );
}
