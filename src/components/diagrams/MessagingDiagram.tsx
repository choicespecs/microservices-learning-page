import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

type Mode = "pubsub" | "queue";

export default function MessagingDiagram() {
  const [mode, setMode] = useState<Mode>("pubsub");
  const [selected, setSelected] = useState<string | null>(null);

  const notes: Record<string, string> = {
    "pubsub-fanout":
      "Publish/subscribe: every subscriber gets its own copy of every message. Add a new consumer (Analytics) without touching the publisher. Used to broadcast facts — 'this happened' — to whoever cares.",
    "pubsub-independent":
      "Each subscriber tracks its own position. A slow or broken subscriber doesn't hold up the others; it just falls behind on its own copy.",
    "queue-share":
      "Competing consumers: one logical queue, N workers, each message delivered to exactly one worker. This is load balancing for work — 'do this task' — not broadcasting.",
    "queue-scale":
      "Throughput scales with worker count. A backlog drains faster when you add workers; a crashed worker's in-flight message is redelivered to another.",
    "queue-order":
      "The catch: with multiple workers, strict ordering is lost unless you partition by key so related messages go to the same worker.",
  };

  return (
    <div>
      <div className="diagram-toggle-group" role="tablist" aria-label="Messaging pattern">
        {(["pubsub", "queue"] as Mode[]).map((m) => (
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
            {m === "pubsub" ? "Publish / Subscribe" : "Competing consumers"}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 560 210" width="100%" role="img" aria-label={mode}>
        <g transform="translate(16, 80)">
          <rect width={110} height={46} rx={8} fill="var(--diagram-surface)" stroke="var(--diagram-border)" strokeWidth={1.5} />
          <text x={55} y={27} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="12">
            Producer
          </text>
        </g>
        <line x1={126} y1={103} x2={196} y2={103} stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
        <polygon points="196,103 188,99 188,107" fill="var(--diagram-text-muted)" />

        <g transform="translate(198, 66)">
          <rect
            width={120}
            height={74}
            rx={8}
            fill="var(--diagram-bg)"
            stroke="var(--diagram-text-muted)"
            strokeWidth={1.5}
          />
          <text x={60} y={26} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="11">
            {mode === "pubsub" ? "topic" : "queue"}
          </text>
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={18 + i * 28}
              y={40}
              width={20}
              height={20}
              rx={3}
              fill="var(--diagram-surface)"
              stroke="var(--diagram-border)"
            />
          ))}
        </g>

        {mode === "pubsub"
          ? [
              { label: "Payment", y: 20, id: "pubsub-fanout" },
              { label: "Shipping", y: 82, id: "pubsub-independent" },
              { label: "Analytics", y: 144, id: "pubsub-fanout" },
            ].map((n) => (
              <g key={n.label} onClick={() => setSelected(n.id)} style={{ cursor: "pointer" }}>
                <line x1={318} y1={103} x2={418} y2={n.y + 20} stroke="var(--diagram-state-healthy)" strokeWidth={1.5} />
                <polygon
                  points={`418,${n.y + 20} 409,${n.y + 16} 411,${n.y + 25}`}
                  fill="var(--diagram-state-healthy)"
                />
                <g transform={`translate(420, ${n.y})`}>
                  <rect width={124} height={40} rx={8} fill="var(--diagram-surface)" stroke="var(--diagram-state-healthy)" strokeWidth={1.5} />
                  <text x={62} y={24} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="11">
                    {n.label}
                  </text>
                </g>
                <text x={370} y={n.y + 12} textAnchor="middle" fill="var(--diagram-state-healthy)" fontFamily="var(--font-mono)" fontSize="9">
                  copy
                </text>
              </g>
            ))
          : [
              { label: "Worker 1", y: 20 },
              { label: "Worker 2", y: 82 },
              { label: "Worker 3", y: 144 },
            ].map((n, i) => (
              <g
                key={n.label}
                onClick={() => setSelected(i === 2 ? "queue-order" : i === 1 ? "queue-scale" : "queue-share")}
                style={{ cursor: "pointer" }}
              >
                <line x1={318} y1={103} x2={418} y2={n.y + 20} stroke="var(--diagram-text-muted)" strokeWidth={1.5} />
                <polygon
                  points={`418,${n.y + 20} 409,${n.y + 16} 411,${n.y + 25}`}
                  fill="var(--diagram-text-muted)"
                />
                <g transform={`translate(420, ${n.y})`}>
                  <rect width={124} height={40} rx={8} fill="var(--diagram-surface)" stroke="var(--diagram-border)" strokeWidth={1.5} />
                  <text x={62} y={24} textAnchor="middle" fill="var(--diagram-text)" fontFamily="var(--font-mono)" fontSize="11">
                    {n.label}
                  </text>
                </g>
              </g>
            ))}

        <text x={370} y={200} textAnchor="middle" fill="var(--diagram-text-muted)" fontFamily="var(--font-sans)" fontSize="11">
          {mode === "pubsub"
            ? "one message → every subscriber"
            : "one message → exactly one worker"}
        </text>
      </svg>

      <InfoPanel
        label={selected ? "Note" : null}
        content={selected ? notes[selected] : null}
        hint="Click a consumer to see how delivery differs."
      />
    </div>
  );
}
