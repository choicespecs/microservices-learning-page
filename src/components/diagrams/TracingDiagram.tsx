import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

interface Span {
  id: string;
  service: string;
  op: string;
  start: number; // ms from trace start
  dur: number; // ms
  depth: number;
  detail: string;
}

const SPANS: Span[] = [
  {
    id: "a",
    service: "gateway",
    op: "POST /checkout",
    start: 0,
    dur: 240,
    depth: 0,
    detail:
      "The root span. Created at the edge when the request arrives with no incoming trace context, so the gateway generates a new trace ID and propagates it downstream in headers (traceparent).",
  },
  {
    id: "b",
    service: "orders",
    op: "createOrder",
    start: 15,
    dur: 205,
    depth: 1,
    detail:
      "A child span. Same trace ID, new span ID, parent = the gateway span. The trace ID travels in the HTTP headers; each hop starts its own span and reports it to the collector independently.",
  },
  {
    id: "c",
    service: "orders",
    op: "SELECT customer",
    start: 25,
    dur: 30,
    depth: 2,
    detail:
      "A DB call instrumented as its own span. Cheap and fast — this is not where the time goes.",
  },
  {
    id: "d",
    service: "payments",
    op: "charge",
    start: 70,
    dur: 130,
    depth: 2,
    detail:
      "Here is the latency. This span is 130ms of the 240ms total — the bar's offset and width show it sits on the critical path. Tracing turns 'checkout feels slow' into 'payments.charge is slow'.",
  },
  {
    id: "e",
    service: "payments",
    op: "POST psp.example",
    start: 80,
    dur: 115,
    depth: 3,
    detail:
      "The outbound call to the third-party payment processor. Most of payments.charge is just waiting on this. A span on an external dependency is where you'd attach a timeout and circuit breaker.",
  },
  {
    id: "f",
    service: "orders",
    op: "publish OrderPlaced",
    start: 205,
    dur: 12,
    depth: 2,
    detail:
      "Fire-and-forget publish after the order is committed. Short span; the async consumers that pick this up will start their own spans linked to this trace.",
  },
];

const TOTAL = 240;
const WIDTH = 460;
const LEFT = 96;

export default function TracingDiagram() {
  const [sel, setSel] = useState<string>("d");
  const span = SPANS.find((s) => s.id === sel)!;

  return (
    <div>
      <svg viewBox="0 0 560 210" width="100%" role="img" aria-label="Distributed trace waterfall for one checkout request">
        {SPANS.map((s, i) => {
          const y = 12 + i * 30;
          const x = LEFT + (s.start / TOTAL) * WIDTH;
          const w = Math.max(3, (s.dur / TOTAL) * WIDTH);
          const on = s.id === sel;
          return (
            <g key={s.id} onClick={() => setSel(s.id)} style={{ cursor: "pointer" }}>
              <text
                x={4}
                y={y + 15}
                fill={on ? "var(--diagram-text)" : "var(--diagram-text-muted)"}
                fontFamily="var(--font-mono)"
                fontSize="9"
              >
                {s.service}
              </text>
              <rect
                x={x}
                y={y + 4}
                width={w}
                height={16}
                rx={3}
                fill={on ? "var(--color-accent)" : "var(--diagram-surface)"}
                stroke={on ? "var(--color-accent)" : "var(--diagram-border)"}
                strokeWidth={1.5}
              />
              <text
                x={x + w + 6}
                y={y + 16}
                fill="var(--diagram-text-muted)"
                fontFamily="var(--font-mono)"
                fontSize="9"
              >
                {s.op} · {s.dur}ms
              </text>
            </g>
          );
        })}
        <line x1={LEFT} y1={6} x2={LEFT} y2={200} stroke="var(--diagram-border)" strokeWidth={1} />
        <text x={LEFT} y={208} fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="8">
          t=0
        </text>
        <text x={LEFT + WIDTH - 20} y={208} fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="8">
          {TOTAL}ms
        </text>
      </svg>

      <InfoPanel
        label={`${span.service} · ${span.op}`}
        content={span.detail}
        hint="Click a span. One trace ID stitches every hop of one request together."
      />
    </div>
  );
}
