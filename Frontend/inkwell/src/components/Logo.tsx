type Props = {
  /** "horizontal" = icon + wordmark, "full" = icon + wordmark + tagline */
  variant?: "horizontal" | "full";
  height?: number;
};

/**
 * Inkwell logo. Both colour variants are rendered and Tailwind's `dark:` variant
 * shows the right one for the active theme, so there is no flash on theme change.
 */
export default function Logo({ variant = "horizontal", height = 36 }: Props) {
  const base = variant === "full" ? "/logo-full" : "/logo-horizontal";

  return (
    <span className="inline-flex">
      <img
        className="block w-auto transition-[height] duration-200 motion-reduce:transition-none dark:hidden"
        src={`${base}.png`}
        alt="Inkwell"
        height={height}
        style={{ height }}
      />
      <img
        className="hidden w-auto transition-[height] duration-200 motion-reduce:transition-none dark:block"
        src={`${base}-dark.png`}
        alt="Inkwell"
        height={height}
        style={{ height }}
      />
    </span>
  );
}
