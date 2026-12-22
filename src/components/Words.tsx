/** Splits text into masked words that slide up one after another. */
export function Words({ text, from = 0, className = "" }: { text: string; from?: number; className?: string }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span className="word">
        <span className={className} style={{ "--i": from + i } as React.CSSProperties}>
          {word}
        </span>
      </span>{" "}
    </span>
  ));
}
