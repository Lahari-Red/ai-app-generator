/**
 * Graceful fallback UI.
 *
 * There are three distinct ways a node can fail to render, and each gets its
 * own clear, user-facing message:
 *
 *   1. UnsupportedComponentFallback — `type` is not in the registry.
 *   2. InvalidComponentFallback     — `type` is known but props failed
 *                                     validation (or `type` is missing / not a
 *                                     string).
 *   3. RenderErrorFallback          — the component code threw at runtime
 *                                     (caught by an error boundary). This is the
 *                                     unexpected backstop; if validation is
 *                                     doing its job it rarely fires.
 *
 * Styling is intentionally calm and "diagnostic" rather than alarming — this is
 * a runtime that's *expected* to meet bad config, not a crash screen.
 */

interface FallbackShellProps {
  tone?: "warn" | "error";
  children: React.ReactNode;
}

function FallbackShell({ tone = "warn", children }: FallbackShellProps) {
  const styles =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-700"
      : "border-amber-200 bg-amber-50 text-amber-800";
  return (
    <div
      role="alert"
      className={`rounded-lg border border-dashed p-4 text-sm ${styles}`}
    >
      {children}
    </div>
  );
}

export function UnsupportedComponentFallback({ type }: { type: string }) {
  return (
    <FallbackShell>
      <p className="font-medium">Unsupported component</p>
      <p className="mt-1 opacity-80">
        Component type <code className="font-mono">&apos;{type}&apos;</code> is
        not supported.
      </p>
    </FallbackShell>
  );
}

export function InvalidComponentFallback({
  type,
  message = "Incomplete or invalid component configuration.",
  issues,
}: {
  type?: string;
  message?: string;
  issues?: string[];
}) {
  return (
    <FallbackShell>
      <p className="font-medium">
        {type ? (
          <>
            Invalid <code className="font-mono">{type}</code> configuration
          </>
        ) : (
          "Invalid configuration"
        )}
      </p>
      <p className="mt-1 opacity-80">{message}</p>
      {issues && issues.length > 0 && (
        <ul className="mt-2 list-inside list-disc space-y-0.5 font-mono text-xs opacity-70">
          {issues.map((issue, i) => (
            <li key={i}>{issue}</li>
          ))}
        </ul>
      )}
    </FallbackShell>
  );
}

export function RenderErrorFallback({ type }: { type?: string }) {
  return (
    <FallbackShell tone="error">
      <p className="font-medium">Something went wrong</p>
      <p className="mt-1 opacity-80">
        The {type ? <code className="font-mono">{type}</code> : "component"}{" "}
        failed to render. The rest of the page is unaffected.
      </p>
    </FallbackShell>
  );
}
