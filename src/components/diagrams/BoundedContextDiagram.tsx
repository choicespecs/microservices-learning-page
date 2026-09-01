import { useState } from "react";
import { InfoPanel } from "./primitives/InfoPanel";

interface Context {
  id: string;
  label: string;
  x: number;
  y: number;
  owns: string;
  customerMeans: string;
}

const CONTEXTS: Context[] = [
  {
    id: "sales",
    label: "Sales",
    x: 20,
    y: 24,
    owns: "Quote, Opportunity, Discount, Lead",
    customerMeans:
      "A prospect with a pipeline stage and a sales rep. Has a company, a deal size — no shipping address, no invoice history.",
  },
  {
    id: "billing",
    label: "Billing",
    x: 210,
    y: 24,
    owns: "Invoice, Payment, Subscription, TaxId",
    customerMeans:
      "A billing account with a payment method, currency, and tax ID. Doesn't care about the sales rep or the delivery address.",
  },
  {
    id: "fulfilment",
    label: "Fulfilment",
    x: 400,
    y: 24,
    owns: "Shipment, Package, Address, Carrier",
    customerMeans:
      "A recipient: a name and a delivery address with handling instructions. No payment method, no pipeline stage.",
  },
  {
    id: "support",
    label: "Support",
    x: 115,
    y: 128,
    owns: "Ticket, SLA, ContactChannel",
    customerMeans:
      "A contact with a support tier, a history of tickets, and preferred channels. A different identifier again.",
  },
  {
    id: "identity",
    label: "Identity",
    x: 305,
    y: 128,
    owns: "User, Credential, Role, Session",
    customerMeans:
      "A login: email, hashed password, MFA, roles. The one context that actually authenticates a person.",
  },
];

export default function BoundedContextDiagram() {
  const [selected, setSelected] = useState<string | null>(null);
  const sel = CONTEXTS.find((c) => c.id === selected) ?? null;

  return (
    <div>
      <svg
        viewBox="0 0 560 210"
        width="100%"
        role="img"
        aria-label="Five bounded contexts of an e-commerce domain, each with its own model of a Customer"
      >
        {CONTEXTS.map((c) => {
          const on = selected === c.id;
          return (
            <g
              key={c.id}
              transform={`translate(${c.x}, ${c.y})`}
              onClick={() => setSelected(c.id)}
              style={{ cursor: "pointer" }}
            >
              <rect
                width={150}
                height={64}
                rx={8}
                fill="var(--diagram-surface)"
                stroke={on ? "var(--color-accent)" : "var(--diagram-border)"}
                strokeWidth={on ? 2.5 : 1.5}
                strokeDasharray="6 3"
              />
              <text
                x={12}
                y={22}
                fill="var(--diagram-text)"
                fontFamily="var(--font-mono)"
                fontSize="12"
              >
                {c.label} context
              </text>
              <text
                x={12}
                y={42}
                fill={on ? "var(--color-accent)" : "var(--diagram-state-healthy)"}
                fontFamily="var(--font-mono)"
                fontSize="10"
              >
                owns: Customer
              </text>
              <text
                x={12}
                y={55}
                fill="var(--diagram-text-muted)"
                fontFamily="var(--font-mono)"
                fontSize="9"
              >
                + its own fields
              </text>
            </g>
          );
        })}
      </svg>

      <InfoPanel
        label={sel ? `${sel.label} — "Customer" means` : null}
        content={sel ? `${sel.customerMeans}  ·  Also owns: ${sel.owns}.` : null}
        hint='Click a context. Each one has a "Customer" — but the same word models a different thing in each.'
      />

      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--text-sm)",
          color: "var(--diagram-text-muted)",
          margin: "8px 0 0",
        }}
      >
        A bounded context is the scope within which one model is consistent and unambiguous. The
        boundaries — not the nouns — are the design work: a good service usually maps to exactly
        one bounded context.
      </p>
    </div>
  );
}
