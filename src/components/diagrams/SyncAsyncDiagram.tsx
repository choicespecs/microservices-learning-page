import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

type Mode = "sync" | "async";

export default function SyncAsyncDiagram() {
  const [mode, setMode] = useState<Mode>("sync");
  const [selected, setSelected] = useState<string | null>(null);

  const notes: Record<string, string> = {
    "sync-chain":
      "Order calls Payment, waits; Payment calls Fraud, waits. Total latency is the sum of the chain, and every service must be up at the same instant. If Fraud is slow, the user's request is slow.",
    "sync-fail":
      "Fraud is down. The failure propagates back up the whole chain — Payment fails, Order fails, the customer sees an error. Temporal coupling: availability multiplies down the call graph.",
    "async-emit":
      "Order writes its own DB and publishes an OrderPlaced event, then returns immediately. It does not know or care who consumes it.",
    "async-consume":
      "Payment and Fraud each consume OrderPlaced on their own schedule. If Fraud is down, its messages queue up and are processed when it recovers — Order was never blocked.",
    "async-cost":
      "The trade: no immediate answer. The caller gets 'accepted', not 'succeeded'. You now need eventual consistency, idempotent consumers, and a way to surface async failures.",
  };

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Communication style">
        {(["sync", "async"] as Mode[]).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            className={`diagram-toggle${mode === m ? " diagram-toggle--active" : ""}`}
            onClick={() => {
              setMode(m);
              setSelected(null);
            }}
          >
            {m === "sync" ? "Synchronous request/response" : "Asynchronous events"}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 560 200" width="100%" role="img" aria-label={mode}>
        {mode === "sync" ? (
          <>
            {[
              { id: "o", label: "Order", x: 20 },
              { id: "p", label: "Payment", x: 220 },
              { id: "f", label: "Fraud", x: 420 },
            ].map((n) => (
              <g key={n.id} transform={`translate(${n.x}, 60)`}>
                <rect
                  width={120}
                  height={48}
                  rx={8}
                  fill="var(--diagram-surface)"
                  stroke="var(--diagram-border)"
                  strokeWidth={1.5}
                />
                <text
                  x={60}
                  y={28}
                  textAnchor="middle"
                  fill="var(--diagram-text)"
                  fontFamily="var(--font-mono)"
                  fontSize="12"
                >
                  {n.label}
                </text>
              </g>
            ))}
            <g onClick={() => setSelected("sync-chain")} style={{ cursor: "pointer" }}>
              <line x1={140} y1={78} x2={218} y2={78} stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
              <polygon points="218,78 210,74 210,82" fill="var(--diagram-text-muted)" />
              <line x1={340} y1={78} x2={418} y2={78} stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
              <polygon points="418,78 410,74 410,82" fill="var(--diagram-text-muted)" />
              <text x={280} y={70} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="10">
                call + block
              </text>
            </g>
            <g onClick={() => setSelected("sync-fail")} style={{ cursor: "pointer" }}>
              <line x1={218} y1={98} x2={140} y2={98} stroke="var(--diagram-state-warning)" strokeWidth={1.5} strokeDasharray="4 3" />
              <line x1={418} y1={98} x2={340} y2={98} stroke="var(--diagram-state-warning)" strokeWidth={1.5} strokeDasharray="4 3" />
              <text x={280} y={122} textAnchor="middle" fill="var(--diagram-state-warning)" fontFamily="var(--font-mono)" fontSize="10">
                failure propagates back up
              </text>
            </g>
            <text x={280} y={160} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-sans)" fontSize="11">
              latency = sum of the chain · all three must be up together
            </text>
          </>
        ) : (
          <>
            <g transform="translate(20, 76)">
              <rect width={120} height={48} rx={8} fill="var(--diagram-surface)" stroke="var(--diagram-state-healthy)" strokeWidth={1.5} />
              <text x={60} y={28} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="12">
                Order
              </text>
            </g>
            <g onClick={() => setSelected("async-emit")} style={{ cursor: "pointer" }}>
              <line x1={140} y1={100} x2={228} y2={100} stroke="var(--diagram-state-healthy)" strokeWidth={1.5} />
              <polygon points="228,100 220,96 220,104" fill="var(--diagram-state-healthy)" />
              <text x={184} y={92} textAnchor="middle" fill="var(--diagram-state-healthy)" fontFamily="var(--font-mono)" fontSize="9">
                publish
              </text>
            </g>
            <g transform="translate(230, 70)">
              <rect width={100} height={60} rx={6} fill="var(--diagram-bg)" stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
              <text x={50} y={26} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="10">
                broker
              </text>
              <text x={50} y={44} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
                OrderPlaced
              </text>
            </g>
            <g onClick={() => setSelected("async-consume")} style={{ cursor: "pointer" }}>
              <line x1={330} y1={86} x2={418} y2={64} stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
              <polygon points="418,64 409,64 413,72" fill="var(--diagram-text-muted)" />
              <line x1={330} y1={114} x2={418} y2={136} stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
              <polygon points="418,136 409,128 413,136" fill="var(--diagram-text-muted)" />
            </g>
            {[
              { label: "Payment", y: 44 },
              { label: "Fraud", y: 116 },
            ].map((n) => (
              <g key={n.label} transform={`translate(420, ${n.y})`}>
                <rect width={120} height={40} rx={8} fill="var(--diagram-surface)" stroke="var(--diagram-border)" strokeWidth={1.5} />
                <text x={60} y={24} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="12">
                  {n.label}
                </text>
              </g>
            ))}
            <g onClick={() => setSelected("async-cost")} style={{ cursor: "pointer" }}>
              <text x={280} y={176} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-sans)" fontSize="11">
                Order returns immediately · consumers catch up on their own · eventually consistent
              </text>
            </g>
          </>
        )}
      </svg>

      <InfoPanel
        label={selected ? "Note" : null}
        content={selected ? notes[selected] : null}
        hint="Click an arrow or label to read what's happening."
      />
    </div>
  );
}
