import { useEffect, useMemo, useRef, useState } from "react";
import type { Workflow, WorkflowNode } from "../types";
import { parseWorkflowJson } from "../utils/parseWorkflowJson";

const NODE_W = 176;
const NODE_H = 58;

// Simple in-memory cache so the same workflow isn't re-fetched if it's
// embedded more than once on the same page.
const cache = new Map<string, Promise<Workflow | null>>();

function loadWorkflow(id: string): Promise<Workflow | null> {
  let pending = cache.get(id);
  if (!pending) {
    pending = fetch(`/workflows/${id}.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => (data ? parseWorkflowJson(data, id) : null))
      .catch(() => null);
    cache.set(id, pending);
  }
  return pending;
}

interface WorkflowPreviewProps {
  id: string;
  height?: number;
}

interface DragState {
  scale: number;
  x: number;
  y: number;
  panning: boolean;
  sx: number;
  sy: number;
  ox: number;
  oy: number;
}

export function WorkflowPreview({ id, height = 440 }: WorkflowPreviewProps) {
  const [workflow, setWorkflow] = useState<Workflow | null | undefined>(undefined); // undefined = loading

  useEffect(() => {
    let cancelled = false;
    setWorkflow(undefined);
    loadWorkflow(id).then((wf) => {
      if (!cancelled) setWorkflow(wf);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState>({ scale: 1, x: 0, y: 0, panning: false, sx: 0, sy: 0, ox: 0, oy: 0 });
  const [selected, setSelected] = useState<WorkflowNode | null>(null);

  const byId = useMemo(() => {
    const map: Record<string, WorkflowNode> = {};
    workflow?.nodes.forEach((n) => (map[n.id] = n));
    return map;
  }, [workflow]);

  const bounds = useMemo(() => {
    if (!workflow) return { w: 0, h: 0 };
    let maxX = 0, maxY = 0;
    workflow.nodes.forEach((n) => {
      maxX = Math.max(maxX, n.x + NODE_W);
      maxY = Math.max(maxY, n.y + NODE_H);
    });
    return { w: maxX + 60, h: maxY + 60 };
  }, [workflow]);

  function applyTransform() {
    const s = drag.current;
    if (innerRef.current) {
      innerRef.current.style.transform = `translate(${s.x}px, ${s.y}px) scale(${s.scale})`;
    }
  }

  function fitToView() {
    const wrap = wrapRef.current;
    if (!wrap || !bounds.w || !bounds.h) return;
    const rect = wrap.getBoundingClientRect();
    const sx = (rect.width - 48) / bounds.w;
    const sy = (rect.height - 48) / bounds.h;
    const s = drag.current;
    s.scale = Math.min(1, sx, sy);
    s.x = (rect.width - bounds.w * s.scale) / 2;
    s.y = (rect.height - bounds.h * s.scale) / 2;
    applyTransform();
  }

  useEffect(() => {
    fitToView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bounds.w, bounds.h]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    function onDown(e: PointerEvent) {
      if ((e.target as HTMLElement).closest(".wf-node")) return;
      const s = drag.current;
      s.panning = true;
      s.sx = e.clientX;
      s.sy = e.clientY;
      s.ox = s.x;
      s.oy = s.y;
      wrap!.classList.add("wf-grabbing");
    }
    function onMove(e: PointerEvent) {
      const s = drag.current;
      if (!s.panning) return;
      s.x = s.ox + (e.clientX - s.sx);
      s.y = s.oy + (e.clientY - s.sy);
      applyTransform();
    }
    function onUp() {
      drag.current.panning = false;
      wrap!.classList.remove("wf-grabbing");
    }
    function onWheel(e: WheelEvent) {
      e.preventDefault();
      const rect = wrap!.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const s = drag.current;
      const prev = s.scale;
      s.scale = Math.min(2.2, Math.max(0.3, s.scale * (e.deltaY < 0 ? 1.08 : 0.92)));
      s.x = mx - (mx - s.x) * (s.scale / prev);
      s.y = my - (my - s.y) * (s.scale / prev);
      applyTransform();
    }

    wrap.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    wrap.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      wrap.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      wrap.removeEventListener("wheel", onWheel);
    };
  }, []);

  function zoom(factor: number) {
    const s = drag.current;
    s.scale = Math.min(2.2, Math.max(0.3, s.scale * factor));
    applyTransform();
  }

  if (workflow === undefined) {
    return (
      <div className="wf-preview wf-preview--loading" style={{ height }}>
        Loading workflow…
      </div>
    );
  }

  if (workflow === null) {
    return (
      <div className="wf-preview wf-preview--missing">
        Workflow <code>{id}</code> wasn't found at <code>/workflows/{id}.json</code>.
      </div>
    );
  }

  return (
    <div className="wf-preview" style={{ height }}>
      <div className="wf-preview-head">
        <span className="wf-preview-name">{workflow.name}</span>
        {workflow.description && <span className="wf-preview-desc">{workflow.description}</span>}
      </div>

      <div className="wf-canvas" ref={wrapRef} onClick={() => setSelected(null)}>
        <div className="wf-inner" ref={innerRef} style={{ width: bounds.w, height: bounds.h }}>
          <svg className="wf-edges" width={bounds.w} height={bounds.h}>
            {workflow.connections.map((c, i) => {
              const from = byId[c.from];
              const to = byId[c.to];
              if (!from || !to) return null;
              const x1 = from.x + NODE_W;
              const y1 = from.y + NODE_H / 2;
              const x2 = to.x;
              const y2 = to.y + NODE_H / 2;
              const dx = Math.max(50, Math.abs(x2 - x1) * 0.5);
              const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
              return (
                <g key={`${c.from}-${c.to}-${i}`}>
                  <path d={d} className={`wf-edge-path${c.kind === "ai" ? " wf-edge-path--ai" : ""}`} />
                  <circle r="2.5" className={`wf-pulse wf-pulse--${c.kind === "ai" ? "ai" : from.type}`}>
                    <animateMotion dur={`${3 + (i % 3) * 0.6}s`} repeatCount="indefinite" path={d} />
                  </circle>
                  {c.label && (
                    <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 8} textAnchor="middle" className="wf-edge-label">
                      {c.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {workflow.nodes.map((n) => (
            <div
              key={n.id}
              className={`wf-node wf-node--${n.type}${selected?.id === n.id ? " is-selected" : ""}`}
              style={{ left: n.x, top: n.y, width: NODE_W, height: NODE_H }}
              onClick={(e) => {
                e.stopPropagation();
                setSelected(n);
              }}
            >
              <span className="wf-node-type">{n.type}</span>
              <div className="wf-node-label">{n.label}</div>
              {n.subtitle && <div className="wf-node-subtitle">{n.subtitle}</div>}
            </div>
          ))}
        </div>

        <div className="wf-controls">
          <button type="button" onClick={() => zoom(1.15)} aria-label="Zoom in">+</button>
          <button type="button" onClick={() => zoom(0.87)} aria-label="Zoom out">−</button>
          <button type="button" onClick={fitToView} aria-label="Fit to view">⤢</button>
        </div>

        {selected && (
          <div className="wf-detail" onClick={(e) => e.stopPropagation()}>
            <button className="wf-detail-close" onClick={() => setSelected(null)} aria-label="Close details">✕</button>
            <span className={`wf-detail-type wf-detail-type--${selected.type}`}>{selected.type}</span>
            <div className="wf-detail-label">{selected.label}</div>
            {selected.subtitle && <div className="wf-detail-subtitle">{selected.subtitle}</div>}
            {selected.details && <p className="wf-detail-text">{selected.details}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
