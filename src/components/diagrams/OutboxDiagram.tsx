import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

type Mode = "dualwrite" | "outbox";

export default function OutboxDiagram() {
  const [mode, setMode] = useState<Mode>("dualwrite");
  const [selected, setSelected] = useState<string | null>(null);

  const notes: Record<string, string> = {
    "dw-db":
      "Step 1: the service commits the order row to its database. This succeeds.",
    "dw-broker":
      "Step 2: the service publishes OrderPlaced to the broker — a separate network call to a separate system. There is no transaction spanning both.",
    "dw-crash":
      "The failure window: the process crashes (or the broker is unreachable) between step 1 and step 2. The row is saved but the event is never sent. Consumers never hear about the order. The reverse — event sent, DB rolled back — is equally possible.",
    "ob-tx":
      "One local transaction writes BOTH the order row and an 'outbox' row in the same database. It's atomic: either both land or neither does. No cross-system coordination.",
    "ob-relay":
      "A separate relay process polls the outbox table (or tails the DB change log via CDC) and publishes each unsent row to the broker, marking it sent afterwards.",
    "ob-retry":
      "If the relay crashes mid-publish, it just re-reads the unsent rows and tries again — so delivery is at-least-once. Consumers must be idempotent (dedupe on the event ID).",
  };

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Approach">
        {(["dualwrite", "outbox"] as Mode[]).map((m) => (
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
            {m === "dualwrite" ? "Dual write (broken)" : "Transactional outbox"}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 560 200" width="100%" role="img" aria-label={mode}>
        <g transform="translate(16, 78)">
          <rect width={110} height={46} rx={8} fill="var(--diagram-surface)" stroke="var(--diagram-border)" strokeWidth={1.5} />
          <text x={55} y={27} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="12">
            Service
          </text>
        </g>

        {mode === "dualwrite" ? (
          <>
            <g onClick={() => setSelected("dw-db")} style={{ cursor: "pointer" }}>
              <line x1={126} y1={92} x2={250} y2={64} stroke="var(--diagram-state-healthy)" strokeWidth={1.5} />
              <polygon points="250,64 241,63 244,72" fill="var(--diagram-state-healthy)" />
              <text x={180} y={68} fill="var(--diagram-state-healthy)" fontFamily="var(--font-mono)" fontSize="9">
                1 · commit row
              </text>
            </g>
            <g onClick={() => setSelected("dw-broker")} style={{ cursor: "pointer" }}>
              <line x1={126} y1={110} x2={250} y2={140} stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
              <polygon points="250,140 241,132 241,141" fill="var(--diagram-text-muted)" />
              <text x={180} y={136} fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
                2 · publish event
              </text>
            </g>
            <g transform="translate(252, 40)">
              <ellipse cx={45} cy={20} rx={45} ry={20} fill="var(--diagram-bg)" stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
              <text x={45} y={24} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="10">
                DB
              </text>
            </g>
            <g transform="translate(252, 120)">
              <rect width={90} height={40} rx={6} fill="var(--diagram-bg)" stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
              <text x={45} y={24} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="10">
                broker
              </text>
            </g>
            <g onClick={() => setSelected("dw-crash")} style={{ cursor: "pointer" }}>
              <line x1={150} y1={70} x2={150} y2={132} stroke="var(--diagram-state-warning)" strokeWidth={2} strokeDasharray="3 3" />
              <text x={150} y={168} textAnchor="middle" fill="var(--diagram-state-warning)" fontFamily="var(--font-mono)" fontSize="10">
                ⚡ crash here → row saved, event lost
              </text>
            </g>
          </>
        ) : (
          <>
            <g onClick={() => setSelected("ob-tx")} style={{ cursor: "pointer" }}>
              <line x1={126} y1={101} x2={236} y2={101} stroke="var(--diagram-state-healthy)" strokeWidth={1.5} />
              <polygon points="236,101 227,97 227,105" fill="var(--diagram-state-healthy)" />
              <text x={180} y={94} textAnchor="middle" fill="var(--diagram-state-healthy)" fontFamily="var(--font-mono)" fontSize="9">
                one local tx
              </text>
            </g>
            <g transform="translate(238, 62)">
              <rect width={120} height={78} rx={8} fill="var(--diagram-bg)" stroke="var(--diagram-state-healthy)" strokeWidth={1.5} />
              <text x={60} y={20} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="10">
                service DB
              </text>
              <rect x={12} y={30} width={96} height={16} rx={3} fill="var(--diagram-surface)" stroke="var(--diagram-border)" />
              <text x={60} y={42} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="8">
                orders
              </text>
              <rect x={12} y={52} width={96} height={16} rx={3} fill="var(--diagram-surface)" stroke="var(--color-accent)" />
              <text x={60} y={64} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="8">
                outbox
              </text>
            </g>
            <g onClick={() => setSelected("ob-relay")} style={{ cursor: "pointer" }}>
              <line x1={358} y1={110} x2={430} y2={110} stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
              <polygon points="430,110 421,106 421,114" fill="var(--diagram-text-muted)" />
              <text x={394} y={103} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="8">
                poll / CDC
              </text>
            </g>
            <g transform="translate(432, 40)">
              <rect width={112} height={40} rx={6} fill="var(--diagram-surface)" stroke="var(--diagram-border)" strokeWidth={1.5} />
              <text x={56} y={24} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="10">
                relay
              </text>
            </g>
            <g transform="translate(432, 92)">
              <rect width={112} height={40} rx={6} fill="var(--diagram-bg)" stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
              <text x={56} y={24} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="10">
                broker
              </text>
            </g>
            <line x1={488} y1={80} x2={488} y2={92} stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
            <g onClick={() => setSelected("ob-retry")} style={{ cursor: "pointer" }}>
              <text x={300} y={178} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-sans)" fontSize="11">
                relay retries safely → at-least-once → consumers dedupe on event ID
              </text>
            </g>
          </>
        )}
      </svg>

      <InfoPanel
        label={selected ? "Note" : null}
        content={selected ? notes[selected] : null}
        hint="Click a step. The dual-write version has a failure window; the outbox closes it."
      />
    </div>
  );
}
