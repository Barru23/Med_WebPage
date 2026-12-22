/**
 * The signature device (CLAUDE.md §8): a single enormous Bodoni word sliced
 * across three panels with visible hairline seams, the panels nudged a few
 * pixels vertically so the seam reads as a deliberate cut. The offset is
 * static (not scroll-driven) to stay calm and respect reduced-motion.
 */
export default function SeamWord({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  const offsets = [-4, 5, -2]; // px, per panel
  return (
    <span
      className={`relative block select-none font-display leading-[0.8] ${className}`}
    >
      {/* Three clipped copies of the word, each nudged vertically. */}
      {offsets.map((dy, i) => (
        <span
          key={i}
          aria-hidden
          data-word={children}
          className="seam-panel absolute inset-0"
          style={{
            clipPath: `inset(0 ${(2 - i) * 33.3334}% 0 ${i * 33.3334}%)`,
            transform: `translateY(${dy}px)`,
          }}
        />
      ))}
      {/* Hairline seams over the cuts. */}
      <span className="seam-rules" aria-hidden>
        <span />
        <span />
        <span />
      </span>
      {/* The real text: sizes the box and is what screen readers and search
          engines read, once. The panels above are painted by CSS. */}
      <span className="opacity-0">{children}</span>
    </span>
  );
}
