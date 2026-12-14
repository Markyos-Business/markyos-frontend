/** Three dots taking turns while a reply is being written. Still under reduced motion. */
export function TypingDots({ label }: { label: string }) {
  return (
    <span role="status" aria-label={label} className="flex items-center gap-space-1" data-typing-dots>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          aria-hidden
          className="size-1.5 animate-typing rounded-full bg-text-muted motion-reduce:animate-none"
          style={{ animationDelay: `calc(${i} * var(--stagger-step) * 4)` }} /* ctl-audit-ignore: a stagger from the motion token, not a fixed style */
        />
      ))}
    </span>
  );
}
