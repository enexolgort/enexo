import type { Workflow } from "../types";

/**
 * Workflows available to the `::workflow[id]` markdown embed.
 * Add a new entry here, then reference it by `id` from any post:
 *
 *   ::workflow[order-processing]
 *   ::workflow[order-processing|520]   (optional custom height in px)
 */
export const workflows: Workflow[] = [
  {
    id: "order-processing",
    name: "New Order Processing",
    description:
      "Fires when a webhook receives an order, validates it, and routes it to fulfillment or a manual review queue.",
    nodes: [
      { id: "n1", type: "trigger",   label: "Order Webhook",     subtitle: "POST /orders/new",      x: 40,   y: 220, details: "Listens for incoming order payloads from the storefront checkout." },
      { id: "n2", type: "action",    label: "Validate Payload",  subtitle: "Schema check",           x: 300,  y: 220, details: "Confirms required fields (sku, qty, customer_id) are present and well-formed." },
      { id: "n3", type: "condition", label: "In Stock?",         subtitle: "inventory.qty > 0",      x: 560,  y: 220, details: "Branches the flow depending on current warehouse inventory." },
      { id: "n4", type: "transform", label: "Build Fulfillment", subtitle: "map → shipping order",   x: 820,  y: 100, details: "Reshapes the order into the format the fulfillment provider expects." },
      { id: "n5", type: "action",    label: "Notify Warehouse",  subtitle: "Slack #fulfillment",     x: 1080, y: 100, details: "Posts the shipping order to the warehouse team's Slack channel." },
      { id: "n6", type: "action",    label: "Flag for Review",   subtitle: "Add to backorder queue", x: 820,  y: 340, details: "Places the order in a manual review queue when stock is insufficient." },
      { id: "n7", type: "output",    label: "Email Customer",    subtitle: "Order confirmation",     x: 1080, y: 340, details: "Sends a confirmation or delay notice to the customer depending on the branch taken." },
    ],
    connections: [
      { from: "n1", to: "n2" },
      { from: "n2", to: "n3" },
      { from: "n3", to: "n4", label: "yes" },
      { from: "n4", to: "n5" },
      { from: "n3", to: "n6", label: "no" },
      { from: "n6", to: "n7" },
      { from: "n5", to: "n7" },
    ],
  },
  {
    id: "lead-enrichment",
    name: "Lead Enrichment",
    description: "Enriches inbound form leads with company data before pushing them to the CRM.",
    nodes: [
      { id: "a1", type: "trigger",   label: "Form Submitted",  subtitle: "Typeform trigger",  x: 40,   y: 160, details: "Fires whenever the contact form on the site is submitted." },
      { id: "a2", type: "transform", label: "Normalize Email", subtitle: "lowercase, trim",   x: 300,  y: 160, details: "Cleans up the email field to avoid duplicate CRM records." },
      { id: "a3", type: "action",    label: "Enrich Company",  subtitle: "Clearbit lookup",   x: 560,  y: 160, details: "Looks up firmographic data for the lead's email domain." },
      { id: "a4", type: "condition", label: "Score > 50?",     subtitle: "lead scoring rule", x: 820,  y: 160, details: "Routes high-intent leads straight to sales." },
      { id: "a5", type: "output",    label: "Push to CRM",     subtitle: "HubSpot: Hot lead", x: 1080, y: 40,  details: "Creates a high-priority deal in HubSpot." },
      { id: "a6", type: "output",    label: "Add to Nurture",  subtitle: "HubSpot: Sequence", x: 1080, y: 280, details: "Enrolls the lead in a nurture email sequence instead." },
    ],
    connections: [
      { from: "a1", to: "a2" },
      { from: "a2", to: "a3" },
      { from: "a3", to: "a4" },
      { from: "a4", to: "a5", label: "yes" },
      { from: "a4", to: "a6", label: "no" },
    ],
  },
];
