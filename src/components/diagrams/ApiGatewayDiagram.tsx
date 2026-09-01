import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

type Mode = "direct" | "gateway";

const SERVICES = ["Catalog", "Cart", "Orders", "Reviews"];

export default function ApiGatewayDiagram() {
  const [mode, setMode] = useState<Mode>("direct");
  const [selected, setSelected] = useState<string | null>(null);

  const notes: Record<string, string> = {
    direct:
      "Clients call each service directly. Every client re-implements auth, retries, and TLS; the client is coupled to how the system is decomposed; a mobile app makes 4 round-trips to render one screen. CORS and public exposure for every service.",
    gateway:
      "One entry point. The gateway terminates TLS, authenticates the caller, rate-limits, and routes. Services move, split, or merge behind it without the client noticing.",
    concerns:
      "Cross-cutting concerns live in one place: authn/authz, rate limiting, request logging, response caching, API-key management, request/response shaping.",
    aggregation:
      "The gateway (or a Backend-for-Frontend) can fan out one client request to several services and compose the response — turning 4 mobile round-trips into 1.",
    risk:
      "Watch out: the gateway is a single point of failure and a deploy bottleneck if teams pile business logic into it. Keep it thin — routing and cross-cutting concerns, not domain rules.",
  };

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Edge style">
        {(["direct", "gateway"] as Mode[]).map((m) => (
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
            {m === "direct" ? "Direct client → service" : "Via API gateway"}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 560 210" width="100%" role="img" aria-label={mode}>
        <g transform="translate(20, 82)">
          <rect width={100} height={46} rx={8} fill="var(--diagram-surface)" stroke="var(--diagram-border)" strokeWidth={1.5} />
          <text x={50} y={20} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="11">
            Client
          </text>
          <text x={50} y={35} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
            web · mobile
          </text>
        </g>

        {mode === "gateway" && (
          <g onClick={() => setSelected("gateway")} style={{ cursor: "pointer" }}>
            <line x1={120} y1={105} x2={196} y2={105} stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
            <polygon points="196,105 188,101 188,109" fill="var(--diagram-text-muted)" />
            <g transform="translate(198, 74)">
              <rect
                width={90}
                height={62}
                rx={8}
                fill="var(--diagram-bg)"
                stroke={selected === "gateway" ? "var(--color-accent)" : "var(--diagram-state-healthy)"}
                strokeWidth={2}
              />
              <text x={45} y={28} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="10">
                API
              </text>
              <text x={45} y={43} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="10">
                Gateway
              </text>
            </g>
          </g>
        )}

        {SERVICES.map((s, i) => {
          const y = 14 + i * 46;
          const fromX = mode === "gateway" ? 288 : 120;
          const fromY = mode === "gateway" ? 105 : 105;
          return (
            <g key={s}>
              <line x1={fromX} y1={fromY} x2={430} y2={y + 17} stroke="var(--diagram-text-muted)" strokeWidth={1.2} />
              <polygon points={`430,${y + 17} 421,${y + 13} 423,${y + 22}`} fill="var(--diagram-text-muted)" />
              <g transform={`translate(432, ${y})`}>
                <rect width={110} height={34} rx={7} fill="var(--diagram-surface)" stroke="var(--diagram-border)" strokeWidth={1.5} />
                <text x={55} y={21} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="11">
                  {s}
                </text>
              </g>
            </g>
          );
        })}

        {mode === "gateway" && (
          <>
            <g onClick={() => setSelected("concerns")} style={{ cursor: "pointer" }}>
              <text x={243} y={158} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
                authn · rate-limit · cache
              </text>
            </g>
            <g onClick={() => setSelected("aggregation")} style={{ cursor: "pointer" }}>
              <text x={243} y={172} textAnchor="middle" fill="var(--diagram-state-healthy)" fontFamily="var(--font-mono)" fontSize="9">
                + aggregate responses
              </text>
            </g>
            <g onClick={() => setSelected("risk")} style={{ cursor: "pointer" }}>
              <text x={243} y={192} textAnchor="middle" fill="var(--diagram-state-warning)" fontFamily="var(--font-mono)" fontSize="9">
                keep it thin ⚠
              </text>
            </g>
          </>
        )}
        {mode === "direct" && (
          <g onClick={() => setSelected("direct")} style={{ cursor: "pointer" }}>
            <text x={250} y={185} textAnchor="middle" fill="var(--diagram-state-warning)" fontFamily="var(--font-sans)" fontSize="11">
              every client re-implements auth, retries, TLS · N round-trips per screen
            </text>
          </g>
        )}
      </svg>

      <InfoPanel
        label={selected ? "Note" : null}
        content={selected ? notes[selected] : null}
        hint="Toggle the modes, then click a label for detail."
      />
    </div>
  );
}
