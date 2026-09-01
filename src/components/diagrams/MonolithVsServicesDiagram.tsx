import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

type View = "monolith" | "services";

const MODULES = ["Orders", "Payments", "Inventory", "Shipping", "Notifications"];

const NOTES: Record<View, Record<string, string>> = {
  monolith: {
    Orders:
      "One deployable unit. Every module is a package inside the same process, calling each other as in-process function calls.",
    Payments:
      "Shares the single database. A schema change for Payments can break a query in Shipping.",
    Inventory:
      "Scales as a whole — if Inventory is hot, you deploy another copy of the entire app, not just Inventory.",
    Shipping:
      "One build, one release. A bug anywhere blocks the whole deploy; a memory leak anywhere takes down everything.",
    Notifications:
      "Simple to develop and trace: one repo, one process, one transaction across all modules.",
  },
  services: {
    Orders:
      "Independently deployable. Its own repo, process, and datastore. Talks to other services over the network (REST / gRPC / messaging).",
    Payments:
      "Owns its own database — no other service reads its tables directly. Can be written in a different language, scaled on its own.",
    Inventory:
      "Scale just this service when it's hot. A crash here degrades checkout but leaves Shipping and Notifications running.",
    Shipping:
      "Released on its own cadence by its own team. The cost: network calls, partial failure, and no cross-service transaction.",
    Notifications:
      "Loosely coupled — often subscribes to events rather than being called directly, so Orders doesn't need to know it exists.",
  },
};

export default function MonolithVsServicesDiagram() {
  const [view, setView] = useState<View>("monolith");
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Architecture style">
        {(["monolith", "services"] as View[]).map((v) => (
          <button
            key={v}
            role="tab"
            aria-selected={view === v}
            className={`diagram-toggle${view === v ? " diagram-toggle--active" : ""}`}
            onClick={() => {
              setView(v);
              setSelected(null);
            }}
          >
            {v === "monolith" ? "Monolith" : "Microservices"}
          </button>
        ))}
      </div>

      <svg
        viewBox="0 0 560 220"
        width="100%"
        role="img"
        aria-label={
          view === "monolith"
            ? "One process containing five modules over one shared database"
            : "Five independent services, each with its own database"
        }
      >
        {view === "monolith" ? (
          <>
            <rect
              x={40}
              y={16}
              width={480}
              height={110}
              rx={10}
              fill="none"
              stroke="var(--diagram-text-muted)"
              strokeWidth={1.5}
            />
            <text
              x={52}
              y={36}
              fill="var(--diagram-text-muted)"
              fontFamily="var(--font-mono)"
              fontSize="11"
            >
              single deployable process
            </text>
            {MODULES.map((m, i) => {
              const on = selected === m;
              return (
                <g
                  key={m}
                  transform={`translate(${52 + i * 93}, 48)`}
                  onClick={() => setSelected(m)}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    width={84}
                    height={64}
                    rx={6}
                    fill="var(--diagram-surface)"
                    stroke={on ? "var(--color-accent)" : "var(--diagram-border)"}
                    strokeWidth={on ? 2 : 1}
                  />
                  <text
                    x={42}
                    y={36}
                    textAnchor="middle"
                    fill="var(--diagram-text)"
                    fontFamily="var(--font-mono)"
                    fontSize="11"
                  >
                    {m}
                  </text>
                </g>
              );
            })}
            <line
              x1={280}
              y1={126}
              x2={280}
              y2={160}
              stroke="var(--diagram-text-muted)"
              strokeWidth={1.5}
            />
            <ellipse
              cx={280}
              cy={186}
              rx={70}
              ry={20}
              fill="var(--diagram-surface)"
              stroke="var(--diagram-text-muted)"
              strokeWidth={1.5}
            />
            <text
              x={280}
              y={190}
              textAnchor="middle"
              fill="var(--diagram-text)"
              fontFamily="var(--font-mono)"
              fontSize="11"
            >
              one shared DB
            </text>
          </>
        ) : (
          <>
            {MODULES.map((m, i) => {
              const on = selected === m;
              return (
                <g
                  key={m}
                  transform={`translate(${16 + i * 108}, 20)`}
                  onClick={() => setSelected(m)}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    width={96}
                    height={58}
                    rx={8}
                    fill="var(--diagram-surface)"
                    stroke={on ? "var(--color-accent)" : "var(--diagram-state-healthy)"}
                    strokeWidth={on ? 2.5 : 1.5}
                  />
                  <text
                    x={48}
                    y={33}
                    textAnchor="middle"
                    fill="var(--diagram-text)"
                    fontFamily="var(--font-mono)"
                    fontSize="11"
                  >
                    {m}
                  </text>
                  <line
                    x1={48}
                    y1={58}
                    x2={48}
                    y2={92}
                    stroke="var(--diagram-text-muted)"
                    strokeWidth={1.5}
                  />
                  <ellipse
                    cx={48}
                    cy={112}
                    rx={34}
                    ry={15}
                    fill="var(--diagram-bg)"
                    stroke="var(--diagram-text-muted)"
                    strokeWidth={1.5}
                  />
                  <text
                    x={48}
                    y={116}
                    textAnchor="middle"
                    fill="var(--diagram-text-muted)"
                    fontFamily="var(--font-mono)"
                    fontSize="9"
                  >
                    own DB
                  </text>
                </g>
              );
            })}
            <text
              x={280}
              y={168}
              textAnchor="middle"
              fill="var(--diagram-text-muted)"
              fontFamily="var(--font-mono)"
              fontSize="11"
            >
              services talk over the network — REST · gRPC · events
            </text>
            <line
              x1={70}
              y1={185}
              x2={490}
              y2={185}
              stroke="var(--diagram-border)"
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
          </>
        )}
      </svg>

      <InfoPanel
        label={selected}
        content={selected ? NOTES[view][selected] : null}
        hint="Click a module to compare how it behaves in each style."
      />
    </div>
  );
}
