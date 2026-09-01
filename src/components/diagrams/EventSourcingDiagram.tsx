import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

const EVENTS = [
  { label: "CartCreated", note: "The first event. State is derived by replaying events from the start — there is no UPDATE, only append." },
  { label: "ItemAdded {sku:A, qty:2}", note: "Appended, never mutated. Adding the same SKU again is another event, not an edit of this one." },
  { label: "ItemAdded {sku:B, qty:1}", note: "The event log is the source of truth. The current cart is a left-fold over these events." },
  { label: "ItemRemoved {sku:A}", note: "A removal is itself an event. You keep the full history: you can see the cart as it was at any past point, and audit exactly how it got here." },
  { label: "CheckedOut", note: "Terminal event for this aggregate. Downstream services consume this from the stream to start their own work." },
];

export default function EventSourcingDiagram() {
  const [n, setN] = useState(2);

  // Derive current-state read model from events[0..n]
  const items: Record<string, number> = {};
  let checkedOut = false;
  EVENTS.slice(0, n + 1).forEach((e) => {
    const m = e.label.match(/^Item(Added|Removed) \{sku:(\w+)(?:, qty:(\d+))?\}/);
    if (m) {
      const [, kind, sku, qty] = m;
      if (kind === "Added") items[sku] = (items[sku] ?? 0) + Number(qty);
      else delete items[sku];
    }
    if (e.label === "CheckedOut") checkedOut = true;
  });

  return (
    <div>
      <svg viewBox="0 0 560 210" width="100%" role="img" aria-label="An event-sourced shopping cart: an append-only event log and a derived read model">
        <text x={8} y={16} fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="10">
          event log (write model) — append only
        </text>
        {EVENTS.map((e, i) => {
          const on = i <= n;
          return (
            <g
              key={i}
              transform={`translate(${8 + i * 108}, 26)`}
              onClick={() => setN(i)}
              style={{ cursor: "pointer" }}
            >
              <rect
                width={100}
                height={46}
                rx={5}
                fill={on ? "var(--diagram-surface)" : "var(--diagram-bg)"}
                stroke={i === n ? "var(--color-accent)" : on ? "var(--diagram-state-healthy)" : "var(--diagram-border)"}
                strokeWidth={i === n ? 2.5 : 1.5}
              />
              <text x={50} y={20} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="8">
                #{i}
              </text>
              <text x={50} y={34} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="7">
                {e.label.split(" ")[0]}
              </text>
            </g>
          );
        })}

        <line x1={60} y1={86} x2={60} y2={112} stroke="var(--diagram-text-muted)" strokeWidth={1.5} strokeDasharray="3 3" />
        <text x={70} y={104} fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
          replay / fold →
        </text>

        <g transform="translate(8, 116)">
          <rect width={300} height={84} rx={8} fill="var(--diagram-bg)" stroke="var(--color-accent)" strokeWidth={1.5} />
          <text x={12} y={20} fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="10">
            read model — cart state at event #{n}
          </text>
          <text x={12} y={42} fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="11">
            {Object.keys(items).length
              ? Object.entries(items).map(([k, v]) => `${k}×${v}`).join("   ")
              : "(empty)"}
          </text>
          <text x={12} y={62} fill={checkedOut ? "var(--diagram-state-healthy)" : "var(--diagram-text-muted)"} fontFamily="var(--font-mono)" fontSize="10">
            status: {checkedOut ? "CHECKED OUT" : "open"}
          </text>
        </g>

        <g transform="translate(330, 116)">
          <rect width={220} height={84} rx={8} fill="var(--diagram-bg)" stroke="var(--diagram-border)" strokeWidth={1.5} />
          <text x={12} y={20} fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="10">
            CQRS split
          </text>
          <text x={12} y={40} fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="9">
            writes → append events
          </text>
          <text x={12} y={56} fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="9">
            reads → query the projection
          </text>
          <text x={12} y={72} fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="8">
            different models, updated async
          </text>
        </g>
      </svg>

      <div className="diagram-toggle-group">
        <button className="diagram-toggle" onClick={() => setN((v) => Math.max(0, v - 1))} disabled={n === 0}>
          ◀
        </button>
        <button
          className="diagram-toggle"
          onClick={() => setN((v) => Math.min(EVENTS.length - 1, v + 1))}
          disabled={n === EVENTS.length - 1}
        >
          ▶ append next event
        </button>
      </div>

      <InfoPanel label={`#${n} · ${EVENTS[n].label}`} content={EVENTS[n].note} hint="Step through the event log; watch the read model fold from it." />
    </div>
  );
}
