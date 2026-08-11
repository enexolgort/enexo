import type { Workflow, WorkflowConnection, WorkflowNode, WorkflowNodeType } from "../types";

/**
 * public/workflows/*.json can be in either shape:
 *
 * 1. A raw n8n export — exactly what you get from n8n's "Download" button
 *    (nodes: [...], connections: { NodeName: { main: [[{node, type, index}]] } }).
 *    This is detected automatically and converted.
 *
 * 2. Our own hand-written shape (id, name, nodes: [{id,type,label,x,y,...}],
 *    connections: [{from,to,label}]) — used as-is, no conversion.
 */

interface RawN8nNode {
  id: string;
  name: string;
  type: string;
  position: [number, number];
  disabled?: boolean;
  parameters?: Record<string, unknown>;
}

interface RawN8nConnectionTarget {
  node: string;
  type: string;
  index: number;
}

type RawN8nConnections = Record<string, Record<string, (RawN8nConnectionTarget[] | null)[]>>;

interface RawN8nExport {
  name?: string;
  nodes: RawN8nNode[];
  connections: RawN8nConnections;
  meta?: { instanceId?: string };
}

function isRawN8nExport(data: unknown): data is RawN8nExport {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;
  return Array.isArray(d.nodes) && d.connections != null && !Array.isArray(d.connections);
}

function classifyNodeType(n8nType: string): WorkflowNodeType {
  const t = n8nType.toLowerCase();
  if (t.includes("trigger") || t.includes("webhook")) return "trigger";
  if (t.endsWith(".if") || t.endsWith(".switch") || t.includes("filter")) return "condition";
  if (t.endsWith(".set") || t.includes("code") || t.includes("function") || t.includes("merge")) return "transform";
  if (t.includes("agent") || t.includes("respondtowebhook")) return "output";
  return "action";
}

// "n8n-nodes-base.googleCalendarTool" -> "Google Calendar Tool"
function humanizeType(n8nType: string): string {
  const last = n8nType.split(".").pop() ?? n8nType;
  const spaced = last.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

// "jackie-assistant" -> "Jackie Assistant" (used as a fallback workflow name from the filename)
function humanizeId(id: string): string {
  return id
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function describeNode(n: RawN8nNode): string {
  const lines = [`Type: ${n.type}`];
  const params = n.parameters ?? {};
  if (typeof params.operation === "string") lines.push(`Operation: ${params.operation}`);
  if (typeof params.resource === "string") lines.push(`Resource: ${params.resource}`);
  if (n.disabled) lines.push("(disabled)");
  return lines.join("\n");
}

// Human label for a connection branch, e.g. If-node output 0/1 -> "yes"/"no",
// ai_tool/ai_languageModel/etc -> "tool"/"model"/...
function connectionLabel(connType: string, branchIndex: number, sourceType: string): string | undefined {
  if (connType === "main") {
    if (sourceType.toLowerCase().endsWith(".if")) return branchIndex === 0 ? "yes" : "no";
    if (sourceType.toLowerCase().endsWith(".switch")) return String(branchIndex);
    return undefined;
  }
  return connType.replace(/^ai_/, "").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
}

function convertN8nExport(data: RawN8nExport, fallbackId: string): Workflow {
  const rawNodes = data.nodes.filter((n) => !n.type.toLowerCase().includes("stickynote"));

  const xs = rawNodes.map((n) => n.position[0]);
  const ys = rawNodes.map((n) => n.position[1]);
  const minX = xs.length ? Math.min(...xs) : 0;
  const minY = ys.length ? Math.min(...ys) : 0;

  const byName = new Map(rawNodes.map((n) => [n.name, n]));

  const nodes: WorkflowNode[] = rawNodes.map((n) => ({
    id: n.name,
    type: classifyNodeType(n.type),
    label: n.name,
    subtitle: humanizeType(n.type),
    x: n.position[0] - minX,
    y: n.position[1] - minY,
    details: describeNode(n),
  }));

  const nodeNames = new Set(nodes.map((n) => n.id));
  const connections: WorkflowConnection[] = [];

  for (const [sourceName, outputs] of Object.entries(data.connections)) {
    if (!nodeNames.has(sourceName)) continue;
    const sourceType = byName.get(sourceName)?.type ?? "";

    for (const [connType, branches] of Object.entries(outputs)) {
      branches.forEach((branch, branchIndex) => {
        (branch ?? []).forEach((target) => {
          if (!nodeNames.has(target.node)) return;
          connections.push({
            from: sourceName,
            to: target.node,
            label: connectionLabel(connType, branchIndex, sourceType),
            kind: connType === "main" ? "main" : "ai",
          });
        });
      });
    }
  }

  return {
    id: fallbackId,
    name: data.name ?? humanizeId(fallbackId),
    nodes,
    connections,
  };
}

export function parseWorkflowJson(data: unknown, fallbackId: string): Workflow | null {
  if (!data || typeof data !== "object") return null;
  if (isRawN8nExport(data)) return convertN8nExport(data, fallbackId);
  // Assume it's already in our own shape.
  return data as Workflow;
}
