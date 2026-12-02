import type { PageMood } from "@/lib/schema";

/**
 * A quiet layer behind the chat that sets the scene: rain, fog, candlelight…
 * Drawn in CSS only (no files), faint enough that text stays easy to read,
 * and still under reduced motion. See `.ambience-*` in globals.css.
 */
export default function Ambience({ mood }: { mood?: PageMood }) {
  if (!mood) return null;
  return (
    <div aria-hidden className={`ambience ambience-${mood}`}>
      <span />
      <span />
    </div>
  );
}
