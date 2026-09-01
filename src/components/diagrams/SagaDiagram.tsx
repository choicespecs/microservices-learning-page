import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

type Mode = "choreography" | "orchestration";

interface Step {
  actor: string;
  label: string;
  detail: string;
  kind: "forward" | "fail" | "compensate";
}

const CHOREOGRAPHY: Step[] = [
  {
    actor: "Order",
    label: "OrderCreated",
    detail:
      "Order service saves the order as PENDING and publishes OrderCreated. No central coordinator — each service reacts to the previous one's event.",
    kind: "forward",
  },
  {
    actor: "Payment",
    label: "PaymentTaken",
    detail:
      "Payment consumes OrderCreated, charges the card, publishes PaymentTaken. It only knows about events, not about Inventory or Shipping.",
    kind: "forward",
  },
  {
    actor: "Inventory",
    label: "OutOfStock ✗",
    detail:
      "Inventory consumes PaymentTaken, tries to reserve stock, and fails. It publishes a failure event (InventoryFailed) instead of a success event.",
    kind: "fail",
  },
  {
    actor: "Payment",
    label: "PaymentRefunded",
    detail:
      "Payment consumes InventoryFailed and runs its compensating action — refund the charge. Every completed step needs a matching undo.",
    kind: "compensate",
  },
  {
    actor: "Order",
    label: "OrderRejected",
    detail:
      "Order consumes the failure chain and moves the order to REJECTED. The saga ends in a consistent state — nothing half-done — but only eventually.",
    kind: "compensate",
  },
];

const ORCHESTRATION: Step[] = [
  {
    actor: "Saga",
    label: "→ chargePayment",
    detail:
      "A central Order Saga orchestrator sends an explicit command to Payment and waits for the reply. The workflow lives in one place, readable top to bottom.",
    kind: "forward",
  },
  {
    actor: "Saga",
    label: "→ reserveStock",
    detail:
      "Payment replied OK. The orchestrator advances and commands Inventory to reserve stock.",
    kind: "forward",
  },
  {
    actor: "Inventory",
    label: "reply: FAILED ✗",
    detail:
      "Inventory replies that it can't reserve stock. The orchestrator — not the services — decides what happens next.",
    kind: "fail",
  },
  {
    actor: "Saga",
    label: "→ refundPayment",
    detail:
      "The orchestrator walks its list of completed steps backwards and issues compensating commands: refundPayment. It tracks saga state in its own store.",
    kind: "compensate",
  },
  {
    actor: "Saga",
    label: "mark REJECTED",
    detail:
      "Orchestrator finishes the rollback and marks the order REJECTED. Trade-off vs choreography: one more moving part, and the orchestrator can become a hotspot of coupling if it grows business logic.",
    kind: "compensate",
  },
];

const COLOR = {
  forward: "var(--diagram-state-healthy)",
  fail: "var(--diagram-state-warning)",
  compensate: "var(--color-accent)",
};

export default function SagaDiagram() {
  const [mode, setMode] = useState<Mode>("choreography");
  const [step, setStep] = useState(0);
  const steps = mode === "choreography" ? CHOREOGRAPHY : ORCHESTRATION;
  const actors =
    mode === "choreography"
      ? ["Order", "Payment", "Inventory", "Shipping"]
      : ["Saga", "Payment", "Inventory", "Shipping"];

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Saga style">
        {(["choreography", "orchestration"] as Mode[]).map((m) => (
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
            {m === "choreography" ? "Choreography (events)" : "Orchestration (commands)"}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 560 210" width="100%" role="img" aria-label={`${mode} saga`}>
        {actors.map((a, i) => (
          <g key={a} transform={`translate(${20 + i * 138}, 12)`}>
            <rect
              width={120}
              height={36}
              rx={8}
              fill="var(--diagram-surface)"
              stroke={a === "Saga" ? "var(--color-accent)" : "var(--diagram-border)"}
              strokeWidth={a === "Saga" ? 2 : 1.5}
            />
            <text x={60} y={23} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="11">
              {a}
            </text>
            <line
              x1={60}
              y1={48}
              x2={60}
              y2={196}
              stroke="var(--diagram-border)"
              strokeWidth={1}
              strokeDasharray="3 4"
            />
          </g>
        ))}

        {steps.slice(0, step + 1).map((st, i) => {
          const y = 62 + i * 28;
          const actorIdx = actors.indexOf(st.actor);
          const x = 80 + actorIdx * 138;
          const active = i === step;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={active ? 6 : 4} fill={COLOR[st.kind]} />
              <text
                x={x + 12}
                y={y + 4}
                fill={active ? "var(--diagram-text)" : "var(--diagram-text-muted)"}
                fontFamily="var(--font-mono)"
                fontSize="11"
                fontWeight={active ? 600 : 400}
              >
                {st.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="diagram-toggle-group">
        <button
          className="diagram-toggle"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
        >
          ◀ back
        </button>
        <button
          className="diagram-toggle"
          onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
          disabled={step === steps.length - 1}
        >
          next ▶
        </button>
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--text-sm)",
            color: "var(--diagram-text-muted)",
            alignSelf: "center",
          }}
        >
          step {step + 1} / {steps.length}
        </span>
      </div>

      <InfoPanel
        label={`${steps[step].actor} — ${steps[step].label}`}
        content={steps[step].detail}
        hint="Step through the saga, including the failure and rollback."
      />

      <div className="diagram-legend">
        <span className="diagram-legend__item">
          <span className="diagram-legend__swatch" style={{ background: COLOR.forward }} /> forward step
        </span>
        <span className="diagram-legend__item">
          <span className="diagram-legend__swatch" style={{ background: COLOR.fail }} /> failure
        </span>
        <span className="diagram-legend__item">
          <span className="diagram-legend__swatch" style={{ background: COLOR.compensate }} /> compensating action
        </span>
      </div>
    </div>
  );
}
