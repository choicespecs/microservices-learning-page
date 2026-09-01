import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

type Mode = "shared" | "perservice";

const SERVICES = ["Orders", "Catalog", "Customers"];

export default function DatabasePerServiceDiagram() {
  const [mode, setMode] = useState<Mode>("shared");
  const [selected, setSelected] = useState<string | null>(null);

  const notes: Record<string, string> = {
    shared:
      "Every service reads and writes the same schema. Looks convenient — joins are free, one transaction spans everything — but the database schema becomes a shared contract nobody owns. Catalog can't change a column without checking Orders and Customers. A runaway query in one service locks tables for all. You have distribution's cost with a monolith's coupling.",
    perservice:
      "Each service owns a private datastore. Nothing outside the service touches it — other services get that data only through the owning service's API or its events. The schema is now an internal detail the team can evolve freely. Different services can even pick different engines (relational for Orders, document for Catalog, graph for a recommendation service).",
    "cost-join":
      "The cost: no cross-service joins. Data that used to be one SQL query is now an API call or a locally-maintained copy (a read model updated from events).",
    "cost-tx":
      "The cost: no cross-service transaction. 'Create order + decrement stock' spans two databases — you need a saga and eventual consistency instead of a single COMMIT.",
    "cost-dup":
      "Some data is deliberately duplicated. Orders keeps a copy of the customer's name and address as they were at order time — both for autonomy and because that's the historically correct value.",
  };

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Data ownership">
        {(["shared", "perservice"] as Mode[]).map((m) => (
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
            {m === "shared" ? "Shared database (anti-pattern)" : "Database per service"}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 560 200" width="100%" role="img" aria-label={mode}>
        {SERVICES.map((s, i) => {
          const on = selected === s;
          return (
            <g
              key={s}
              transform={`translate(${40 + i * 175}, 14)`}
              onClick={() => setSelected(mode === "shared" ? "shared" : "perservice")}
              style={{ cursor: "pointer" }}
            >
              <rect
                width={130}
                height={44}
                rx={8}
                fill="var(--diagram-surface)"
                stroke={on ? "var(--color-accent)" : "var(--diagram-state-healthy)"}
                strokeWidth={1.5}
              />
              <text x={65} y={27} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="12">
                {s}
              </text>
            </g>
          );
        })}

        {mode === "shared" ? (
          <>
            {SERVICES.map((_, i) => (
              <line
                key={i}
                x1={105 + i * 175}
                y1={58}
                x2={280}
                y2={120}
                stroke="var(--diagram-state-warning)"
                strokeWidth={1.5}
              />
            ))}
            <ellipse
              cx={280}
              cy={150}
              rx={90}
              ry={26}
              fill="var(--diagram-bg)"
              stroke="var(--diagram-state-warning)"
              strokeWidth={2}
            />
            <text x={280} y={148} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="11">
              one shared schema
            </text>
            <text x={280} y={164} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
              nobody owns it
            </text>
          </>
        ) : (
          <>
            {SERVICES.map((_, i) => {
              const x = 105 + i * 175;
              return (
                <g key={i}>
                  <line x1={x} y1={58} x2={x} y2={96} stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
                  <ellipse
                    cx={x}
                    cy={118}
                    rx={44}
                    ry={20}
                    fill="var(--diagram-bg)"
                    stroke="var(--diagram-state-healthy)"
                    strokeWidth={1.5}
                  />
                  <text x={x} y={122} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
                    private DB
                  </text>
                </g>
              );
            })}
            <g onClick={() => setSelected("cost-join")} style={{ cursor: "pointer" }}>
              <text x={120} y={170} fill="var(--diagram-state-warning)" fontFamily="var(--font-mono)" fontSize="9">
                no joins
              </text>
            </g>
            <g onClick={() => setSelected("cost-tx")} style={{ cursor: "pointer" }}>
              <text x={260} y={170} fill="var(--diagram-state-warning)" fontFamily="var(--font-mono)" fontSize="9">
                no cross-service tx
              </text>
            </g>
            <g onClick={() => setSelected("cost-dup")} style={{ cursor: "pointer" }}>
              <text x={410} y={170} fill="var(--diagram-state-warning)" fontFamily="var(--font-mono)" fontSize="9">
                some duplication
              </text>
            </g>
          </>
        )}
      </svg>

      <InfoPanel
        label={selected ? "Note" : null}
        content={selected ? notes[selected] : null}
        hint="Toggle the modes; click a service or a cost label."
      />
    </div>
  );
}
