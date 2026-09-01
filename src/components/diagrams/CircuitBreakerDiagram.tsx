import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

type State = "closed" | "open" | "half";

const META: Record<State, { title: string; detail: string; color: string }> = {
  closed: {
    title: "CLOSED — calls flow through",
    detail:
      "Normal operation. Requests pass to the downstream service. The breaker counts failures in a rolling window. When the failure rate crosses the threshold (say 50% over 20 calls), it trips to OPEN.",
    color: "var(--diagram-state-healthy)",
  },
  open: {
    title: "OPEN — calls fail fast",
    detail:
      "The breaker rejects calls immediately without touching the downstream service — returning an error or a fallback in microseconds. This stops the caller's threads from piling up on a dead dependency and gives it time to recover. After a cool-down timer it moves to HALF-OPEN.",
    color: "var(--diagram-state-warning)",
  },
  half: {
    title: "HALF-OPEN — probe",
    detail:
      "A limited number of trial requests are allowed through. If they succeed, the breaker resets to CLOSED. If any fail, it snaps back to OPEN and the cool-down starts again. This avoids hammering a service that is still unhealthy.",
    color: "var(--color-accent)",
  },
};

const POS: Record<State, { x: number; y: number }> = {
  closed: { x: 90, y: 60 },
  open: { x: 400, y: 60 },
  half: { x: 245, y: 150 },
};

export default function CircuitBreakerDiagram() {
  const [state, setState] = useState<State>("closed");

  const edge = (from: State, to: State, label: string) => {
    const a = POS[from];
    const b = POS[to];
    const mx = (a.x + b.x) / 2 + 60;
    const my = (a.y + b.y) / 2 + 20;
    return (
      <g key={`${from}-${to}`}>
        <line
          x1={a.x + 60}
          y1={a.y + 20}
          x2={b.x + 60}
          y2={b.y + 20}
          stroke="var(--diagram-text-muted)"
          strokeWidth={1.2}
          strokeDasharray="4 3"
        />
        <text x={mx} y={my} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
          {label}
        </text>
      </g>
    );
  };

  return (
    <div>
      <svg viewBox="0 0 560 210" width="100%" role="img" aria-label="Circuit breaker state machine">
        {edge("closed", "open", "failures > threshold")}
        {edge("open", "half", "after cool-down")}
        {edge("half", "closed", "probe ok")}
        {edge("half", "open", "probe fails")}

        {(Object.keys(META) as State[]).map((s) => {
          const p = POS[s];
          const on = state === s;
          return (
            <g
              key={s}
              transform={`translate(${p.x}, ${p.y})`}
              onClick={() => setState(s)}
              style={{ cursor: "pointer" }}
            >
              <rect
                width={120}
                height={40}
                rx={20}
                fill="var(--diagram-surface)"
                stroke={on ? META[s].color : "var(--diagram-border)"}
                strokeWidth={on ? 3 : 1.5}
              />
              <text
                x={60}
                y={25}
                textAnchor="middle"
                fill={on ? META[s].color : "var(--diagram-text)"}
                fontFamily="var(--font-mono)"
                fontSize="12"
              >
                {s.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>

      <InfoPanel label={META[state].title} content={META[state].detail} hint="Click a state." />

      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--text-sm)",
          color: "var(--diagram-text-muted)",
          margin: "8px 0 0",
        }}
      >
        A circuit breaker sits in the caller, wrapping calls to one dependency. It converts slow,
        cascading failure into fast, contained failure — pair it with a sensible timeout, a bounded
        retry (with jitter), and a fallback response.
      </p>
    </div>
  );
}
