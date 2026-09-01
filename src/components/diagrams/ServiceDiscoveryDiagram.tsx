import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

type Mode = "client" | "server";

export default function ServiceDiscoveryDiagram() {
  const [mode, setMode] = useState<Mode>("client");
  const [step, setStep] = useState(0);

  const flows: Record<Mode, { label: string; detail: string }[]> = {
    client: [
      {
        label: "1 · instances register",
        detail:
          "Each Order instance registers its host:port with the service registry (Consul, Eureka, etcd) on startup and sends heartbeats. The registry drops instances that stop reporting.",
      },
      {
        label: "2 · client queries registry",
        detail:
          "The caller asks the registry directly: 'where is order-service?' and gets back the current list of healthy instances.",
      },
      {
        label: "3 · client load-balances",
        detail:
          "The caller picks an instance itself (round-robin, least-connections) and calls it directly. No extra network hop — but every client language needs a discovery library, and the LB logic is duplicated.",
      },
    ],
    server: [
      {
        label: "1 · instances register",
        detail:
          "Instances still register with a registry — but here it's usually the platform doing it: Kubernetes records Pod IPs behind a Service; a cloud load balancer tracks a target group.",
      },
      {
        label: "2 · client calls a stable name",
        detail:
          "The caller just calls a fixed address — http://order-service — and knows nothing about instances. No discovery client needed.",
      },
      {
        label: "3 · router load-balances",
        detail:
          "A load balancer / router (kube-proxy, an L7 proxy, a cloud LB) resolves the name and forwards to a healthy instance. One extra hop, but discovery is language-agnostic and centrally managed.",
      },
    ],
  };

  const steps = flows[mode];
  const s = steps[step];

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Discovery style">
        {(["client", "server"] as Mode[]).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            className={`diagram-toggle${mode === m ? " diagram-toggle--active" : ""}`}
            onClick={() => {
              setMode(m);
              setStep(0);
            }}
          >
            {m === "client" ? "Client-side discovery" : "Server-side discovery"}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 560 190" width="100%" role="img" aria-label={`${mode}-side discovery`}>
        <g transform="translate(20, 74)">
          <rect width={100} height={44} rx={8} fill="var(--diagram-surface)" stroke="var(--diagram-border)" strokeWidth={1.5} />
          <text x={50} y={27} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="11">
            Caller
          </text>
        </g>

        <g transform="translate(232, 6)">
          <rect
            width={110}
            height={44}
            rx={8}
            fill="var(--diagram-bg)"
            stroke={step >= 1 ? "var(--color-accent)" : "var(--diagram-text-muted)"}
            strokeWidth={1.5}
          />
          <text x={55} y={20} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="10">
            registry
          </text>
          <text x={55} y={34} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
            {mode === "client" ? "Consul / Eureka" : "k8s / cloud LB"}
          </text>
        </g>

        {mode === "server" && (
          <g transform="translate(232, 74)">
            <rect
              width={110}
              height={44}
              rx={8}
              fill="var(--diagram-bg)"
              stroke={step >= 2 ? "var(--color-accent)" : "var(--diagram-text-muted)"}
              strokeWidth={1.5}
            />
            <text x={55} y={27} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="10">
              router / LB
            </text>
          </g>
        )}

        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(452, ${18 + i * 52})`}>
            <rect
              width={96}
              height={36}
              rx={7}
              fill="var(--diagram-surface)"
              stroke={step >= 0 ? "var(--diagram-state-healthy)" : "var(--diagram-border)"}
              strokeWidth={1.5}
            />
            <text x={48} y={16} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="10">
              order-svc
            </text>
            <text x={48} y={29} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
              instance {i + 1}
            </text>
          </g>
        ))}

        {/* register arrows */}
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            x1={452}
            y1={36 + i * 52}
            x2={344}
            y2={28}
            stroke={step >= 0 ? "var(--diagram-state-healthy)" : "var(--diagram-border)"}
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        ))}

        {mode === "client" ? (
          <>
            <line
              x1={120}
              y1={88}
              x2={230}
              y2={34}
              stroke={step >= 1 ? "var(--color-accent)" : "var(--diagram-border)"}
              strokeWidth={1.5}
            />
            <text x={165} y={54} fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
              query
            </text>
            <line
              x1={120}
              y1={96}
              x2={450}
              y2={70}
              stroke={step >= 2 ? "var(--color-accent)" : "var(--diagram-border)"}
              strokeWidth={1.5}
            />
            <text x={300} y={92} fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
              direct call to chosen instance
            </text>
          </>
        ) : (
          <>
            <line
              x1={120}
              y1={96}
              x2={230}
              y2={96}
              stroke={step >= 1 ? "var(--color-accent)" : "var(--diagram-border)"}
              strokeWidth={1.5}
            />
            <text x={150} y={90} fill="var(--diagram-text-muted)" fontFamily="var(--font-mono)" fontSize="9">
              call name
            </text>
            <line
              x1={342}
              y1={96}
              x2={450}
              y2={70}
              stroke={step >= 2 ? "var(--color-accent)" : "var(--diagram-border)"}
              strokeWidth={1.5}
            />
            <line
              x1={287}
              y1={74}
              x2={287}
              y2={50}
              stroke={step >= 2 ? "var(--color-accent)" : "var(--diagram-border)"}
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          </>
        )}
      </svg>

      <div className="diagram-toggle-group" role="tablist" aria-label="Step">
        {steps.map((st, i) => (
          <button
            key={i}
            className={`diagram-toggle${step === i ? " diagram-toggle--active" : ""}`}
            onClick={() => setStep(i)}
          >
            {st.label}
          </button>
        ))}
      </div>

      <InfoPanel label={s.label} content={s.detail} hint="Step through the flow." />
    </div>
  );
}
