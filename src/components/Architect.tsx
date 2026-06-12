import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  PaletteCategory,
  PlacedNode,
  Connection,
  ConnKind,
  ArchScenario,
  ValidationResult,
} from '../architect/types';
import { CATALOG, CATALOG_BY_ID, CATEGORY_ORDER } from '../architect/catalog';
import { CONN_KINDS, CONN_KIND_ORDER } from '../architect/connKinds';
import { SCENARIOS } from '../architect/scenarios';
import { validate } from '../architect/validate';
import { domainName } from '../study';
import {
  CursorIcon,
  LinkIcon,
  PlusIcon,
  MinusIcon,
  FitIcon,
  TargetIcon,
  TrashIcon,
  PanelLeftIcon,
  PanelRightIcon,
  SparkleIcon,
  CopyIcon,
  UndoIcon,
  RedoIcon,
  PlayIcon,
  ExternalIcon,
  CloseIcon,
} from '../icons';
import { Modal } from './Modal';
import { TEMPLATES, type ArchTemplate } from '../architect/templates';
import { describeArchitecture } from '../architect/describe';
import { translateArchitecture } from '../ai/translate';
import { loadAiSettings, aiConfigured } from '../ai/settings';
import { requestReview, requestScenario } from '../ai/api';

const NODE_W = 104;
const NODE_H = 92;
const ICON = 40;
const MIN_K = 0.4;
const MAX_K = 2.2;
// Snap distances in screen pixels (divided by zoom when used in world space).
const SNAP_PX = 6;
// Half the 22px dot pitch of the canvas background, so grid snaps land on dots
// or exactly between them.
const GRID = 11;
// How far past the node border connector lines anchor.
const EDGE_PAD = 3;
const HISTORY_CAP = 100;

let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

interface Camera {
  x: number;
  y: number;
  k: number;
}

type Tool = 'select' | 'connect';

// One undoable canvas state. Nodes and connections only; camera and selection
// are intentionally not part of history (undo should never yank the viewport).
interface Snap {
  nodes: PlacedNode[];
  conns: Connection[];
}

// The active pointer gesture, tracked in a ref so window listeners can read it
// without going stale. Once a gesture starts, all movement is handled at the
// window level, so the pointer can leave the element it grabbed without
// dropping the gesture.
type Gesture =
  | {
      kind: 'drag';
      uid: string; // the grabbed node (snapping anchors to this one)
      startWorld: { x: number; y: number };
      starts: Map<string, { x: number; y: number }>; // every moving node's start pos
      moved: boolean;
      before: Snap; // pre-drag state, pushed to history if the drag actually moved
    }
  | { kind: 'pan'; sx: number; sy: number; camx: number; camy: number }
  | { kind: 'marquee'; x0: number; y0: number }
  | { kind: 'connect'; from: string }
  | null;

const center = (n: PlacedNode) => ({ x: n.x + NODE_W / 2, y: n.y + NODE_H / 2 });

// Panel width persistence for the resizable palette / scenario panels.
const PANEL_KEY = 'ai103-arch-panels-v1';
const PANEL_MIN = { pal: 150, scen: 220 };
const PANEL_MAX = { pal: 380, scen: 480 };
function loadPanelW(which: 'pal' | 'scen', fallback: number): number {
  try {
    const raw = JSON.parse(localStorage.getItem(PANEL_KEY) ?? '{}');
    const v = Number(raw[which]);
    if (Number.isFinite(v) && v >= PANEL_MIN[which] && v <= PANEL_MAX[which]) return v;
  } catch {
    /* ignore */
  }
  return fallback;
}
function savePanelW(which: 'pal' | 'scen', value: number) {
  try {
    const raw = JSON.parse(localStorage.getItem(PANEL_KEY) ?? '{}');
    raw[which] = Math.round(value);
    localStorage.setItem(PANEL_KEY, JSON.stringify(raw));
  } catch {
    /* ignore */
  }
}

// Point on (just outside) n's border, along the line from n's center toward pt.
// Keeps arrowheads visible instead of buried under the node.
function edgePoint(n: PlacedNode, pt: { x: number; y: number }) {
  const c = center(n);
  const dx = pt.x - c.x;
  const dy = pt.y - c.y;
  const hw = NODE_W / 2 + EDGE_PAD;
  const hh = NODE_H / 2 + EDGE_PAD;
  const t = Math.min(
    dx !== 0 ? hw / Math.abs(dx) : Infinity,
    dy !== 0 ? hh / Math.abs(dy) : Infinity,
  );
  if (!isFinite(t)) return c;
  const tt = Math.min(t, 1);
  return { x: c.x + dx * tt, y: c.y + dy * tt };
}

export function Architect({
  onSolved,
  onOpenSettings,
  search: searchProp,
  onSearch,
  tplRequest,
  ideaRequest,
}: {
  onSolved: (id: string) => void;
  onOpenSettings: () => void;
  search?: string;
  onSearch?: (value: string) => void;
  /** Load a predefined agent template (with walkthrough); n makes repeats fire. */
  tplRequest?: { id: string; n: number } | null;
  /** Turn a typed agent description into an AI scenario; n makes repeats fire. */
  ideaRequest?: { text: string; n: number } | null;
}) {
  const [nodes, setNodes] = useState<PlacedNode[]>([]);
  const [conns, setConns] = useState<Connection[]>([]);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [selectedConn, setSelectedConn] = useState<string | null>(null);
  const [tool, setTool] = useState<Tool>('select');
  const [connKind, setConnKind] = useState<ConnKind>('data');
  const [searchInner, setSearchInner] = useState('');
  // Controlled by App when the global top-bar search drives the palette filter;
  // falls back to local state when Architect is used on its own.
  const search = searchProp ?? searchInner;
  const setSearch = onSearch ?? setSearchInner;
  const [openCats, setOpenCats] = useState<Set<PaletteCategory>>(new Set(['Models']));
  const [cam, setCam] = useState<Camera>({ x: 0, y: 0, k: 1 });
  const [scenario, setScenario] = useState<ArchScenario | null>(null);
  const [aiScenarios, setAiScenarios] = useState<ArchScenario[]>([]);
  const [aiScenarioLoading, setAiScenarioLoading] = useState(false);
  const [aiScenarioError, setAiScenarioError] = useState('');
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [hoverTarget, setHoverTarget] = useState<string | null>(null);
  const [guides, setGuides] = useState<{ v: number[]; h: number[] } | null>(null);
  const [marquee, setMarquee] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(
    null,
  );
  const [paletteOpen, setPaletteOpen] = useState(true);
  const [scenarioOpen, setScenarioOpen] = useState(true);
  // Panel widths are drag-resizable (Lucidchart-style) and remembered.
  const [palW, setPalW] = useState(() => loadPanelW('pal', 224));
  const [scenW, setScenW] = useState(() => loadPanelW('scen', 312));
  const [splitDrag, setSplitDrag] = useState<'pal' | 'scen' | null>(null);
  const [histVer, setHistVer] = useState(0);
  // Template gallery + guided walkthrough state.
  const [tplOpen, setTplOpen] = useState(false);
  const [walk, setWalk] = useState<{
    tpl: ArchTemplate;
    step: number;
    uidByKey: Record<string, string>;
    connIds: string[];
  } | null>(null);

  // "Explain my architecture" (AI) modal state.
  const [explainOpen, setExplainOpen] = useState(false);
  const [explainLoading, setExplainLoading] = useState(false);
  const [explainText, setExplainText] = useState('');
  const [explainError, setExplainError] = useState('');
  const [copied, setCopied] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const gestureRef = useRef<Gesture>(null);
  const histRef = useRef<{ past: Snap[]; future: Snap[] }>({ past: [], future: [] });
  const lastNudgeRef = useRef(0);
  const rafRef = useRef(0);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const camRef = useRef(cam);
  const nodesRef = useRef(nodes);
  const connsRef = useRef(conns);
  const connKindRef = useRef(connKind);
  const toolRef = useRef(tool);
  const selRef = useRef(sel);
  camRef.current = cam;
  nodesRef.current = nodes;
  connsRef.current = conns;
  connKindRef.current = connKind;
  toolRef.current = tool;
  selRef.current = sel;

  // ---- history ----
  const snapNow = useCallback(
    (): Snap => ({ nodes: nodesRef.current, conns: connsRef.current }),
    [],
  );
  const pushHist = useCallback((before: Snap) => {
    const h = histRef.current;
    h.past.push(before);
    if (h.past.length > HISTORY_CAP) h.past.shift();
    h.future = [];
    setHistVer((v) => v + 1);
  }, []);
  const applySnap = useCallback((s: Snap) => {
    setNodes(s.nodes);
    setConns(s.conns);
    const ids = new Set(s.nodes.map((n) => n.uid));
    setSel((prev) => new Set([...prev].filter((u) => ids.has(u))));
    setSelectedConn((c) => (c && s.conns.some((x) => x.id === c) ? c : null));
    setPendingFrom(null);
    setResult(null);
  }, []);
  const undo = useCallback(() => {
    const h = histRef.current;
    const prev = h.past.pop();
    if (!prev) return;
    h.future.push({ nodes: nodesRef.current, conns: connsRef.current });
    applySnap(prev);
    setHistVer((v) => v + 1);
  }, [applySnap]);
  const redo = useCallback(() => {
    const h = histRef.current;
    const next = h.future.pop();
    if (!next) return;
    h.past.push({ nodes: nodesRef.current, conns: connsRef.current });
    applySnap(next);
    setHistVer((v) => v + 1);
  }, [applySnap]);
  void histVer; // read so the linter knows the re-render trigger is intentional
  const canUndo = histRef.current.past.length > 0;
  const canRedo = histRef.current.future.length > 0;

  // Screen (client) coordinates to world (pre-camera) coordinates. Reads refs so
  // it is safe to call from window event handlers.
  const clientToWorld = useCallback((clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    const c = camRef.current;
    const sx = clientX - (rect?.left ?? 0);
    const sy = clientY - (rect?.top ?? 0);
    return { x: (sx - c.x) / c.k, y: (sy - c.y) / c.k };
  }, []);

  const hitNode = useCallback((wx: number, wy: number): PlacedNode | null => {
    const list = nodesRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const n = list[i];
      if (wx >= n.x && wx <= n.x + NODE_W && wy >= n.y && wy <= n.y + NODE_H) return n;
    }
    return null;
  }, []);

  // ---- palette filtering ----
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const byCat = new Map<PaletteCategory, typeof CATALOG>();
    for (const s of CATALOG) {
      if (q) {
        const hay = (s.name + ' ' + s.category + ' ' + (s.tags ?? []).join(' ')).toLowerCase();
        if (!hay.includes(q)) continue;
      }
      const list = byCat.get(s.category) ?? [];
      list.push(s);
      byCat.set(s.category, list);
    }
    return byCat;
  }, [search]);

  const toggleCat = (c: PaletteCategory) =>
    setOpenCats((prev) => {
      const next = new Set(prev);
      next.has(c) ? next.delete(c) : next.add(c);
      return next;
    });

  // ---- adding / removing (every commit pushes history first) ----
  const addNode = useCallback(
    (serviceId: string, x: number, y: number) => {
      pushHist(snapNow());
      const node: PlacedNode = { uid: uid('n'), serviceId, x: x - NODE_W / 2, y: y - NODE_H / 2 };
      setNodes((ns) => [...ns, node]);
      setSel(new Set([node.uid]));
      setSelectedConn(null);
      setResult(null);
      return node.uid;
    },
    [pushHist, snapNow],
  );

  const removeNodes = useCallback(
    (uids: Set<string>) => {
      if (uids.size === 0) return;
      pushHist(snapNow());
      setNodes((ns) => ns.filter((n) => !uids.has(n.uid)));
      setConns((cs) => cs.filter((c) => !uids.has(c.from) && !uids.has(c.to)));
      setSel((s) => new Set([...s].filter((u) => !uids.has(u))));
      setPendingFrom((f) => (f && uids.has(f) ? null : f));
      setResult(null);
    },
    [pushHist, snapNow],
  );

  const removeConn = useCallback(
    (id: string) => {
      pushHist(snapNow());
      setConns((cs) => cs.filter((c) => c.id !== id));
      setSelectedConn((s) => (s === id ? null : s));
      setResult(null);
    },
    [pushHist, snapNow],
  );

  const setConnKindFor = (id: string, kind: ConnKind) => {
    const cur = connsRef.current.find((c) => c.id === id);
    if (!cur || cur.kind === kind) return;
    pushHist(snapNow());
    setConns((cs) => cs.map((c) => (c.id === id ? { ...c, kind } : c)));
    setResult(null);
  };

  const addConnection = useCallback(
    (from: string, to: string, kind: ConnKind) => {
      const dup = connsRef.current.some(
        (c) =>
          c.kind === kind &&
          ((c.from === from && c.to === to) || (c.from === to && c.to === from)),
      );
      if (dup) return;
      pushHist(snapNow());
      setConns((cs) => [...cs, { id: uid('c'), from, to, kind }]);
      setResult(null);
    },
    [pushHist, snapNow],
  );

  const clearCanvas = () => {
    if (nodesRef.current.length === 0 && connsRef.current.length === 0) return;
    pushHist(snapNow());
    setNodes([]);
    setConns([]);
    setSel(new Set());
    setSelectedConn(null);
    setPendingFrom(null);
    setResult(null);
  };

  const duplicateSelection = useCallback(() => {
    const ids = selRef.current;
    if (ids.size === 0) return;
    pushHist(snapNow());
    const map = new Map<string, string>();
    const clones: PlacedNode[] = [];
    for (const n of nodesRef.current) {
      if (!ids.has(n.uid)) continue;
      const nu = uid('n');
      map.set(n.uid, nu);
      clones.push({ uid: nu, serviceId: n.serviceId, x: n.x + 24, y: n.y + 24 });
    }
    const cloneConns: Connection[] = [];
    for (const c of connsRef.current) {
      if (map.has(c.from) && map.has(c.to)) {
        cloneConns.push({ id: uid('c'), from: map.get(c.from)!, to: map.get(c.to)!, kind: c.kind });
      }
    }
    setNodes((ns) => [...ns, ...clones]);
    setConns((cs) => [...cs, ...cloneConns]);
    setSel(new Set(map.values()));
    setSelectedConn(null);
    setResult(null);
  }, [pushHist, snapNow]);

  // ---- drag from palette (HTML5 drag-and-drop) ----
  const onPaletteDragStart = (e: React.DragEvent, serviceId: string) => {
    e.dataTransfer.setData('text/az-service', serviceId);
    e.dataTransfer.effectAllowed = 'copy';
  };
  const onCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const serviceId = e.dataTransfer.getData('text/az-service');
    if (!serviceId || !CATALOG_BY_ID[serviceId]) return;
    const w = clientToWorld(e.clientX, e.clientY);
    // Land on the grid right away so the first placement already looks tidy.
    addNode(
      serviceId,
      Math.round(w.x / GRID) * GRID,
      Math.round(w.y / GRID) * GRID,
    );
  };
  const addAtViewCenter = (serviceId: string) => {
    const rect = svgRef.current?.getBoundingClientRect();
    const c = camRef.current;
    const wx = ((rect?.width ?? 600) / 2 - c.x) / c.k;
    const wy = ((rect?.height ?? 400) / 2 - c.y) / c.k;
    addNode(serviceId, Math.round(wx / GRID) * GRID, Math.round(wy / GRID) * GRID);
  };

  // ---- start gestures ----
  const startConnect = (e: React.PointerEvent, n: PlacedNode) => {
    e.stopPropagation();
    e.preventDefault();
    gestureRef.current = { kind: 'connect', from: n.uid };
    setPendingFrom(n.uid);
    setCursor(center(n));
    setHoverTarget(null);
  };

  const onNodeDown = (e: React.PointerEvent, n: PlacedNode) => {
    e.stopPropagation();
    e.preventDefault();
    if (toolRef.current === 'connect') {
      startConnect(e, n);
      return;
    }
    setSelectedConn(null);
    if (e.shiftKey) {
      // Shift-click toggles membership without starting a drag.
      setSel((prev) => {
        const next = new Set(prev);
        next.has(n.uid) ? next.delete(n.uid) : next.add(n.uid);
        return next;
      });
      return;
    }
    // Clicking an unselected node selects just it; clicking inside the current
    // selection keeps the group so the whole group drags together.
    const moving = selRef.current.has(n.uid) ? new Set(selRef.current) : new Set([n.uid]);
    setSel(moving);
    const w = clientToWorld(e.clientX, e.clientY);
    const starts = new Map<string, { x: number; y: number }>();
    for (const node of nodesRef.current) {
      if (moving.has(node.uid)) starts.set(node.uid, { x: node.x, y: node.y });
    }
    gestureRef.current = {
      kind: 'drag',
      uid: n.uid,
      startWorld: w,
      starts,
      moved: false,
      before: snapNow(),
    };
  };

  const onCanvasDown = (e: React.PointerEvent) => {
    setSelectedConn(null);
    setPendingFrom(null);
    if (e.shiftKey && e.button === 0) {
      // Shift-drag on empty canvas rubber-band selects, like Lucidchart.
      const w = clientToWorld(e.clientX, e.clientY);
      gestureRef.current = { kind: 'marquee', x0: w.x, y0: w.y };
      setMarquee({ x0: w.x, y0: w.y, x1: w.x, y1: w.y });
      return;
    }
    setSel(new Set());
    gestureRef.current = {
      kind: 'pan',
      sx: e.clientX,
      sy: e.clientY,
      camx: camRef.current.x,
      camy: camRef.current.y,
    };
  };

  // ---- window-level move/up: the heart of smooth dragging ----
  // pointermove can fire faster than the display refreshes, so the handler just
  // records the latest position and one rAF per frame applies it.
  useEffect(() => {
    const applyMove = () => {
      rafRef.current = 0;
      const p = lastPointerRef.current;
      const g = gestureRef.current;
      if (!p || !g) return;
      if (g.kind === 'drag') {
        const w = clientToWorld(p.x, p.y);
        let dx = w.x - g.startWorld.x;
        let dy = w.y - g.startWorld.y;
        if (!g.moved && Math.hypot(dx, dy) * camRef.current.k < 3) return;
        g.moved = true;

        // Snap the grabbed node against every non-moving node: edges and
        // centers on both axes, Lucidchart-style, with guide lines. Falls back
        // to the background grid when nothing aligns.
        const s0 = g.starts.get(g.uid)!;
        const nx = s0.x + dx;
        const ny = s0.y + dy;
        const t = SNAP_PX / camRef.current.k;
        const others = nodesRef.current.filter((n) => !g.starts.has(n.uid));
        let bestX: { d: number; adj: number; line: number } | null = null;
        let bestY: { d: number; adj: number; line: number } | null = null;
        const mineX = [nx, nx + NODE_W / 2, nx + NODE_W];
        const mineY = [ny, ny + NODE_H / 2, ny + NODE_H];
        for (const o of others) {
          const oX = [o.x, o.x + NODE_W / 2, o.x + NODE_W];
          const oY = [o.y, o.y + NODE_H / 2, o.y + NODE_H];
          for (const m of mineX)
            for (const v of oX) {
              const d = Math.abs(v - m);
              if (d < t && (!bestX || d < bestX.d)) bestX = { d, adj: v - m, line: v };
            }
          for (const m of mineY)
            for (const v of oY) {
              const d = Math.abs(v - m);
              if (d < t && (!bestY || d < bestY.d)) bestY = { d, adj: v - m, line: v };
            }
        }
        if (bestX) dx += bestX.adj;
        else {
          const gx = Math.round(nx / GRID) * GRID;
          if (Math.abs(gx - nx) < t) dx += gx - nx;
        }
        if (bestY) dy += bestY.adj;
        else {
          const gy = Math.round(ny / GRID) * GRID;
          if (Math.abs(gy - ny) < t) dy += gy - ny;
        }
        setGuides(
          bestX || bestY
            ? { v: bestX ? [bestX.line] : [], h: bestY ? [bestY.line] : [] }
            : null,
        );
        setNodes((ns) =>
          ns.map((x) => {
            const st = g.starts.get(x.uid);
            return st ? { ...x, x: st.x + dx, y: st.y + dy } : x;
          }),
        );
      } else if (g.kind === 'pan') {
        setCam((c) => ({ ...c, x: g.camx + (p.x - g.sx), y: g.camy + (p.y - g.sy) }));
      } else if (g.kind === 'marquee') {
        const w = clientToWorld(p.x, p.y);
        setMarquee({ x0: g.x0, y0: g.y0, x1: w.x, y1: w.y });
      } else if (g.kind === 'connect') {
        const w = clientToWorld(p.x, p.y);
        setCursor(w);
        const over = hitNode(w.x, w.y);
        setHoverTarget(over && over.uid !== g.from ? over.uid : null);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!gestureRef.current) return;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      if (!rafRef.current) rafRef.current = requestAnimationFrame(applyMove);
    };
    const onUp = (e: PointerEvent) => {
      const g = gestureRef.current;
      gestureRef.current = null;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      if (!g) return;
      if (g.kind === 'connect') {
        const w = clientToWorld(e.clientX, e.clientY);
        const target = hitNode(w.x, w.y);
        if (target && target.uid !== g.from) {
          addConnection(g.from, target.uid, connKindRef.current);
        }
        setPendingFrom(null);
        setCursor(null);
        setHoverTarget(null);
      } else if (g.kind === 'drag') {
        if (g.moved) pushHist(g.before);
        setGuides(null);
      } else if (g.kind === 'marquee') {
        const w = clientToWorld(e.clientX, e.clientY);
        const x0 = Math.min(g.x0, w.x);
        const x1 = Math.max(g.x0, w.x);
        const y0 = Math.min(g.y0, w.y);
        const y1 = Math.max(g.y0, w.y);
        const hit = nodesRef.current
          .filter((n) => n.x + NODE_W > x0 && n.x < x1 && n.y + NODE_H > y0 && n.y < y1)
          .map((n) => n.uid);
        // Shift started the marquee, so it adds to the selection.
        setSel((prev) => new Set([...prev, ...hit]));
        setMarquee(null);
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [clientToWorld, hitNode, addConnection, pushHist]);

  // ---- wheel: two-finger scroll pans, pinch or Ctrl/Cmd+scroll zooms ----
  // This is how Lucidchart and Figma treat the wheel, and it makes trackpads
  // feel native. Browsers report pinch as a wheel event with ctrlKey set.
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const rect = el.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        setCam((c) => {
          const k = clamp(c.k * Math.exp(-e.deltaY * 0.01), MIN_K, MAX_K);
          const wx = (sx - c.x) / c.k;
          const wy = (sy - c.y) / c.k;
          return { k, x: sx - wx * k, y: sy - wy * k };
        });
      } else {
        setCam((c) => ({ ...c, x: c.x - e.deltaX, y: c.y - e.deltaY }));
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // ---- toolbar camera controls ----
  const zoomBy = (factor: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    const sx = (rect?.width ?? 0) / 2;
    const sy = (rect?.height ?? 0) / 2;
    setCam((c) => {
      const k = clamp(c.k * factor, MIN_K, MAX_K);
      const wx = (sx - c.x) / c.k;
      const wy = (sy - c.y) / c.k;
      return { k, x: sx - wx * k, y: sy - wy * k };
    });
  };
  const resetView = useCallback(() => setCam({ x: 0, y: 0, k: 1 }), []);
  const fitTo = useCallback(
    (list: PlacedNode[]) => {
      if (list.length === 0) return resetView();
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;
      const minX = Math.min(...list.map((n) => n.x));
      const minY = Math.min(...list.map((n) => n.y));
      const maxX = Math.max(...list.map((n) => n.x + NODE_W));
      const maxY = Math.max(...list.map((n) => n.y + NODE_H));
      const pad = 70;
      const bw = maxX - minX || NODE_W;
      const bh = maxY - minY || NODE_H;
      const k = clamp(
        Math.min((rect.width - pad * 2) / bw, (rect.height - pad * 2) / bh),
        MIN_K,
        MAX_K,
      );
      setCam({
        k,
        x: rect.width / 2 - (minX + bw / 2) * k,
        y: rect.height / 2 - (minY + bh / 2) * k,
      });
    },
    [resetView],
  );
  const fitView = () => fitTo(nodes);

  // Load a reference template: replace the canvas with the prebuilt diagram
  // and (by default) start its guided walkthrough. Undoable like any other edit.
  const loadTemplate = useCallback(
    (tpl: ArchTemplate, opts?: { walkthrough?: boolean }) => {
      pushHist(snapNow());
      const uidByKey: Record<string, string> = {};
      const newNodes: PlacedNode[] = tpl.nodes.map((n) => {
        const u = uid('n');
        uidByKey[n.key] = u;
        return { uid: u, serviceId: n.serviceId, x: n.x, y: n.y };
      });
      const connIds: string[] = [];
      const newConns: Connection[] = tpl.conns.map((c) => {
        const id = uid('c');
        connIds.push(id);
        return { id, from: uidByKey[c.from], to: uidByKey[c.to], kind: c.kind };
      });
      setNodes(newNodes);
      setConns(newConns);
      setSel(new Set());
      setSelectedConn(null);
      setPendingFrom(null);
      setResult(null);
      setTplOpen(false);
      setWalk(opts?.walkthrough === false ? null : { tpl, step: 0, uidByKey, connIds });
      requestAnimationFrame(() => fitTo(newNodes));
    },
    [pushHist, snapNow, fitTo],
  );

  // Predefined agents: the sidebar, Home templates, and Agent Store hand in a
  // template id; load it with its guided walkthrough so the callouts teach how
  // that agent is built. The counter retriggers on repeat clicks.
  const tplReqSeen = useRef(0);
  useEffect(() => {
    if (!tplRequest || tplRequest.n === tplReqSeen.current) return;
    tplReqSeen.current = tplRequest.n;
    const tpl = TEMPLATES.find((t) => t.id === tplRequest.id);
    if (tpl) loadTemplate(tpl);
  }, [tplRequest, loadTemplate]);

  // Deep link: ?template=<id> preloads a reference diagram without the
  // walkthrough card. The portfolio's Architecture blade uses this so its live
  // preview lands on a built canvas instead of an empty one.
  const deepLinkedRef = useRef(false);
  useEffect(() => {
    if (deepLinkedRef.current) return;
    deepLinkedRef.current = true;
    const id = new URLSearchParams(window.location.search).get('template');
    const tpl = TEMPLATES.find((t) => t.id === id);
    if (tpl) {
      loadTemplate(tpl, { walkthrough: false });
      // Fit again once the layout has settled; the first fit can run before
      // the canvas has its final size on a cold load.
      setTimeout(() => fitTo(nodesRef.current), 120);
    }
  }, [loadTemplate, fitTo]);

  // ---- keyboard ----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const mod = e.metaKey || e.ctrlKey;

      if (mod && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
        return;
      }
      if (mod && (e.key === 'y' || e.key === 'Y')) {
        e.preventDefault();
        redo();
        return;
      }
      if (mod && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault();
        duplicateSelection();
        return;
      }
      if (mod && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setSel(new Set(nodesRef.current.map((n) => n.uid)));
        setSelectedConn(null);
        return;
      }
      if (mod) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedConn) removeConn(selectedConn);
        else if (selRef.current.size > 0) removeNodes(selRef.current);
        return;
      }
      if (e.key.startsWith('Arrow')) {
        if (selRef.current.size === 0) return;
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        // A burst of nudges counts as one undo step.
        const now = Date.now();
        if (now - lastNudgeRef.current > 600) pushHist(snapNow());
        lastNudgeRef.current = now;
        const ids = selRef.current;
        setNodes((ns) => ns.map((n) => (ids.has(n.uid) ? { ...n, x: n.x + dx, y: n.y + dy } : n)));
        setResult(null);
        return;
      }
      if (e.key === 'Escape') {
        setTool('select');
        setPendingFrom(null);
        setCursor(null);
        setHoverTarget(null);
        setSelectedConn(null);
        setMarquee(null);
        setGuides(null);
        setWalk(null);
        gestureRef.current = null;
      }
      if (e.key === 'v' || e.key === 'V') setTool('select');
      if (e.key === 'c' || e.key === 'C') setTool('connect');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedConn, removeNodes, removeConn, undo, redo, duplicateSelection, pushHist, snapNow]);

  // ---- scenario ----
  const allScenarios = useMemo(() => [...SCENARIOS, ...aiScenarios], [aiScenarios]);
  const pickScenario = (id: string) => {
    setScenario(allScenarios.find((s) => s.id === id) ?? null);
    setResult(null);
  };
  const check = () => {
    if (!scenario) return;
    const r = validate(scenario, nodes, conns);
    setResult(r);
    if (r.complete) onSolved(scenario.id);
  };

  const generateScenario = useCallback(
    async (idea?: string) => {
      setAiScenarioLoading(true);
      setAiScenarioError('');
      const res = await requestScenario(allScenarios.map((s) => s.title), idea);
      setAiScenarioLoading(false);
      if (!res.ok) {
        setAiScenarioError(res.message);
        return;
      }
      setAiScenarios((list) => [...list, res.value]);
      setScenario(res.value);
      setResult(null);
    },
    [allScenarios],
  );

  // "Describe the agent you want to create" from the Home hero: have the AI
  // write a scenario around the idea and open the Evaluate panel on it.
  const ideaReqSeen = useRef(0);
  useEffect(() => {
    if (!ideaRequest || ideaRequest.n === ideaReqSeen.current) return;
    ideaReqSeen.current = ideaRequest.n;
    setScenarioOpen(true);
    void generateScenario(ideaRequest.text);
  }, [ideaRequest, generateScenario]);

  // ---- explain / review my architecture (AI) ----
  // Server first (the site's own Azure OpenAI, same pattern as the portfolio
  // Copilot); falls back to the visitor's own Azure OpenAI settings if the
  // server endpoint isn't deployed or is out of budget.
  const explain = useCallback(async () => {
    setExplainOpen(true);
    setExplainError('');
    setExplainText('');
    setCopied(false);

    if (nodesRef.current.length === 0) {
      setExplainError(
        'Place a few services on the canvas first, then I can explain the architecture.',
      );
      return;
    }

    setExplainLoading(true);
    const description = describeArchitecture(nodesRef.current, connsRef.current, scenario);
    const server = await requestReview(description, scenario?.title ?? null);
    if (server.ok) {
      setExplainText(server.value);
      setExplainLoading(false);
      return;
    }
    if (server.status === 429) {
      setExplainError(server.message);
      setExplainLoading(false);
      return;
    }

    // Server AI not available: fall back to bring-your-own-key.
    const settings = loadAiSettings();
    if (!aiConfigured(settings)) {
      setExplainError('not-configured');
      setExplainLoading(false);
      return;
    }
    try {
      const text = await translateArchitecture({ description, scenario }, settings);
      setExplainText(text);
    } catch (err) {
      setExplainError(err instanceof Error ? err.message : String(err));
    } finally {
      setExplainLoading(false);
    }
  }, [scenario]);

  const copyExplain = useCallback(() => {
    if (!navigator.clipboard) return;
    navigator.clipboard
      .writeText(explainText)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {
        /* ignore */
      });
  }, [explainText]);

  // Drag a panel splitter. Window-level listeners so the pointer can wander.
  const startSplit = (which: 'pal' | 'scen') => (e: React.PointerEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = which === 'pal' ? palW : scenW;
    const set = which === 'pal' ? setPalW : setScenW;
    setSplitDrag(which);
    const width = (ev: PointerEvent) =>
      clamp(
        which === 'pal' ? startW + (ev.clientX - startX) : startW - (ev.clientX - startX),
        PANEL_MIN[which],
        PANEL_MAX[which],
      );
    const onMove = (ev: PointerEvent) => set(width(ev));
    const onUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setSplitDrag(null);
      savePanelW(which, width(ev));
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };
  const resetSplit = (which: 'pal' | 'scen') => {
    const def = which === 'pal' ? 224 : 312;
    (which === 'pal' ? setPalW : setScenW)(def);
    savePanelW(which, def);
  };

  const gridCols = [
    ...(paletteOpen ? [`${palW}px`, '6px'] : []),
    'minmax(0, 1fr)',
    ...(scenarioOpen ? ['6px', `${scenW}px`] : []),
  ].join(' ');

  const single = sel.size === 1 ? nodes.find((n) => sel.has(n.uid)) : undefined;
  const selectedSvc = single ? CATALOG_BY_ID[single.serviceId] : null;
  const fromNode = pendingFrom ? nodes.find((n) => n.uid === pendingFrom) : null;
  const editingConn = selectedConn ? conns.find((c) => c.id === selectedConn) ?? null : null;
  const hoverNode = hoverTarget ? nodes.find((n) => n.uid === hoverTarget) : null;

  // Walkthrough spotlight: which nodes/links the current step highlights.
  const walkStep = walk ? walk.tpl.steps[walk.step] : null;
  const focusN = walk && walkStep ? new Set(walkStep.focusNodes.map((k) => walk.uidByKey[k])) : null;
  const focusC = walk && walkStep ? new Set(walkStep.focusConns.map((i) => walk.connIds[i])) : null;

  const archClass =
    'arch' + (paletteOpen ? '' : ' no-palette') + (scenarioOpen ? '' : ' no-scenario');

  return (
    <div className="arch-shell">
      {/* ---- Foundry-style header: project crumb + workflow tabs ---- */}
      <div className="arch-tabs">
        <div className="arch-proj">
          <span className="arch-proj-mark" aria-hidden="true">
            <SparkleIcon size={13} />
          </span>
          <strong>Agent Builder</strong>
          <em>ai103-lab / my-agent</em>
        </div>
        <nav className="arch-tabnav" aria-label="Builder views">
          <button className="arch-tab on">Build</button>
          <button className="arch-tab" onClick={() => setTplOpen(true)}>
            Templates
          </button>
          <button
            className={scenarioOpen ? 'arch-tab on' : 'arch-tab'}
            onClick={() => setScenarioOpen((v) => !v)}
            title="Show or hide the challenge panel"
          >
            Evaluate
          </button>
        </nav>
        <div className="arch-tabs-right">
          <button
            className="f-pill ghost"
            onClick={explain}
            title="Use AI to explain and review your architecture"
          >
            <SparkleIcon size={14} /> Explain
          </button>
          <button
            className="f-pill primary"
            onClick={check}
            disabled={!scenario}
            title={scenario ? 'Grade your build against the scenario' : 'Pick a challenge first (Evaluate panel)'}
          >
            Run check
          </button>
        </div>
      </div>

      <div className={archClass} style={{ gridTemplateColumns: gridCols }}>
      {/* ---------------- Palette ---------------- */}
      {paletteOpen && (
        <aside className="arch-palette">
          <div className="arch-search">
            <input
              type="text"
              placeholder="Search components (e.g. rag, agent, safety)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="arch-pal-list">
            {CATEGORY_ORDER.map((cat) => {
              const items = filtered.get(cat);
              if (!items || items.length === 0) return null;
              const open = openCats.has(cat) || search.trim().length > 0;
              return (
                <div key={cat} className="pal-cat">
                  <button className="pal-cat-head" onClick={() => toggleCat(cat)}>
                    <span className={open ? 'pal-caret open' : 'pal-caret'}>›</span>
                    {cat}
                    <span className="pal-count">{items.length}</span>
                  </button>
                  {open && (
                    <div className="pal-items">
                      {items.map((s) => (
                        <div
                          key={s.id}
                          className="pal-item"
                          draggable
                          onDragStart={(e) => onPaletteDragStart(e, s.id)}
                          onDoubleClick={() => addAtViewCenter(s.id)}
                          title={`${s.name}. ${s.blurb}\n(drag onto the canvas, or double-click to add)`}
                        >
                          <img src={s.icon} alt="" width={22} height={22} draggable={false} />
                          <span>{s.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      )}
      {paletteOpen && (
        <div
          className={splitDrag === 'pal' ? 'arch-split dragging' : 'arch-split'}
          onPointerDown={startSplit('pal')}
          onDoubleClick={() => resetSplit('pal')}
          title="Drag to resize the palette (double-click to reset)"
        />
      )}

      {/* ---------------- Canvas ---------------- */}
      <div className="arch-canvas-col">
        <div className="arch-toolbar">
          <div className="tb-group">
            <button
              className={paletteOpen ? 'tb-btn tb-newnode on' : 'tb-btn tb-newnode'}
              onClick={() => setPaletteOpen((v) => !v)}
              title={paletteOpen ? 'Hide the node palette' : 'Open the node palette'}
            >
              <PlusIcon size={15} />
              <span>New node</span>
            </button>
          </div>

          <div className="tb-sep" />

          <div className="tb-group">
            <button
              className={tool === 'select' ? 'tb-btn on' : 'tb-btn'}
              onClick={() => setTool('select')}
              title="Select and move (V)"
            >
              <CursorIcon size={15} />
              <span>Select</span>
            </button>
            <button
              className={tool === 'connect' ? 'tb-btn on' : 'tb-btn'}
              onClick={() => setTool('connect')}
              title="Connect: drag from one service to another (C)"
            >
              <LinkIcon size={15} />
              <span>Connect</span>
            </button>
          </div>

          <div className="tb-sep" />

          <div className="tb-group">
            <button className="tb-icon" onClick={undo} disabled={!canUndo} title="Undo (Cmd/Ctrl+Z)">
              <UndoIcon size={15} />
            </button>
            <button
              className="tb-icon"
              onClick={redo}
              disabled={!canRedo}
              title="Redo (Cmd/Ctrl+Shift+Z)"
            >
              <RedoIcon size={15} />
            </button>
          </div>

          <div className="tb-sep" />

          <div className="tb-group tb-kinds" role="group" aria-label="Connection type">
            <span className="tb-label">{editingConn ? 'Edit link' : 'New link'}</span>
            {CONN_KIND_ORDER.map((k) => {
              const def = CONN_KINDS[k];
              const active = editingConn ? editingConn.kind === k : connKind === k;
              return (
                <button
                  key={k}
                  className={active ? 'kind-chip on' : 'kind-chip'}
                  onClick={() => (editingConn ? setConnKindFor(editingConn.id, k) : setConnKind(k))}
                  title={def.hint}
                >
                  <svg width={20} height={8} aria-hidden="true">
                    <line
                      x1="1"
                      y1="4"
                      x2="19"
                      y2="4"
                      stroke={def.color}
                      strokeWidth={def.width}
                      strokeDasharray={def.dash || undefined}
                    />
                  </svg>
                  <span>{def.short}</span>
                </button>
              );
            })}
          </div>

          <div className="tb-sep" />

          <div className="tb-group">
            <button className="tb-icon" onClick={() => zoomBy(0.9)} title="Zoom out">
              <MinusIcon size={15} />
            </button>
            <span className="tb-zoom">{Math.round(cam.k * 100)}%</span>
            <button className="tb-icon" onClick={() => zoomBy(1.1)} title="Zoom in">
              <PlusIcon size={15} />
            </button>
            <button className="tb-icon" onClick={fitView} title="Fit to content">
              <FitIcon size={15} />
            </button>
            <button className="tb-icon" onClick={resetView} title="Reset view">
              <TargetIcon size={15} />
            </button>
          </div>

          <div className="tb-sep" />

          <button className="tb-icon danger" onClick={clearCanvas} title="Clear the canvas">
            <TrashIcon size={15} />
          </button>

          <div className="tb-spacer" />

          <div className="tb-group">
            <button
              className={paletteOpen ? 'tb-icon on' : 'tb-icon'}
              onClick={() => setPaletteOpen((v) => !v)}
              title={paletteOpen ? 'Hide the palette' : 'Show the palette'}
            >
              <PanelLeftIcon size={15} />
            </button>
            <button
              className={scenarioOpen ? 'tb-icon on' : 'tb-icon'}
              onClick={() => setScenarioOpen((v) => !v)}
              title={scenarioOpen ? 'Hide the challenge panel' : 'Show the challenge panel'}
            >
              <PanelRightIcon size={15} />
            </button>
          </div>
        </div>

        <div
          className={'arch-canvas' + (tool === 'connect' ? ' connecting' : '')}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
          }}
          onDrop={onCanvasDrop}
        >
          <svg ref={svgRef} className="arch-scene" onPointerDown={onCanvasDown}>
            <defs>
              {CONN_KIND_ORDER.map((k) => (
                <marker
                  key={k}
                  id={`arr-${k}`}
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M0,0 L10,5 L0,10 z" fill={CONN_KINDS[k].color} />
                </marker>
              ))}
            </defs>
            <g transform={`translate(${cam.x} ${cam.y}) scale(${cam.k})`}>
              {/* connections, anchored to node borders so arrowheads stay visible */}
              {conns.map((c) => {
                const a = nodes.find((n) => n.uid === c.from);
                const b = nodes.find((n) => n.uid === c.to);
                if (!a || !b) return null;
                const pa = edgePoint(a, center(b));
                const pb = edgePoint(b, center(a));
                const def = CONN_KINDS[c.kind];
                const mx = (pa.x + pb.x) / 2;
                const my = (pa.y + pb.y) / 2;
                const isSel = selectedConn === c.id;
                const flowCls = focusC ? (focusC.has(c.id) ? ' flow-on' : ' flow-dim') : '';
                return (
                  <g
                    key={c.id}
                    className={'arch-link' + (isSel ? ' sel' : '') + flowCls}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelectedConn(c.id);
                      setSel(new Set());
                    }}
                  >
                    <line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} className="arch-link-hit" />
                    <line
                      x1={pa.x}
                      y1={pa.y}
                      x2={pb.x}
                      y2={pb.y}
                      stroke={def.color}
                      strokeWidth={isSel ? def.width + 1 : def.width}
                      strokeDasharray={def.dash || undefined}
                      fill="none"
                      markerEnd={`url(#arr-${c.kind})`}
                      markerStart={def.biArrow ? `url(#arr-${c.kind})` : undefined}
                    />
                    {focusC?.has(c.id) && (
                      <line
                        x1={pa.x}
                        y1={pa.y}
                        x2={pb.x}
                        y2={pb.y}
                        className="arch-flow-line"
                        stroke={def.color}
                        strokeWidth={def.width + 2}
                      />
                    )}
                    <g className="arch-link-tag" transform={`translate(${mx} ${my})`}>
                      <rect
                        x={-def.short.length * 3.6 - 6}
                        y={-9}
                        width={def.short.length * 7.2 + 12}
                        height={18}
                        rx={9}
                      />
                      <text textAnchor="middle" dominantBaseline="central" fill={def.color}>
                        {def.short}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* pending connection line, magnetized to the hovered target */}
              {fromNode && cursor && (
                <line
                  x1={edgePoint(fromNode, hoverNode ? center(hoverNode) : cursor).x}
                  y1={edgePoint(fromNode, hoverNode ? center(hoverNode) : cursor).y}
                  x2={hoverNode ? edgePoint(hoverNode, center(fromNode)).x : cursor.x}
                  y2={hoverNode ? edgePoint(hoverNode, center(fromNode)).y : cursor.y}
                  stroke={CONN_KINDS[connKind].color}
                  strokeWidth={CONN_KINDS[connKind].width}
                  strokeDasharray="5 5"
                  className="arch-link-pending"
                />
              )}

              {/* nodes, each grouped with its own connect handles */}
              {nodes.map((n) => {
                const svc = CATALOG_BY_ID[n.serviceId];
                if (!svc) return null;
                const isSel = sel.has(n.uid);
                const isFrom = pendingFrom === n.uid;
                const isTarget = hoverTarget === n.uid;
                const c = center(n);
                const handles: [number, number][] = [
                  [c.x, n.y],
                  [n.x + NODE_W, c.y],
                  [c.x, n.y + NODE_H],
                  [n.x, c.y],
                ];
                return (
                  <g key={n.uid} className="arch-nodeg">
                    <foreignObject x={n.x} y={n.y} width={NODE_W} height={NODE_H}>
                      <div
                        className={
                          'arch-node' +
                          (isSel ? ' sel' : '') +
                          (isFrom ? ' connect-from' : '') +
                          (isTarget ? ' connect-target' : '') +
                          (tool === 'connect' ? ' connectable' : '') +
                          (focusN ? (focusN.has(n.uid) ? ' flow-focus' : ' flow-dim') : '')
                        }
                        onPointerDown={(e) => onNodeDown(e, n)}
                      >
                        <img src={svc.icon} alt="" width={ICON} height={ICON} draggable={false} />
                        <span className="arch-node-label">{svc.name}</span>
                      </div>
                    </foreignObject>
                    {handles.map(([hx, hy], i) => (
                      <circle
                        key={i}
                        className="arch-handle"
                        cx={hx}
                        cy={hy}
                        r={6}
                        onPointerDown={(e) => startConnect(e, n)}
                      />
                    ))}
                  </g>
                );
              })}

              {/* alignment guides while dragging */}
              {guides?.v.map((x) => (
                <line key={`gv${x}`} className="arch-guide" x1={x} y1={-100000} x2={x} y2={100000} />
              ))}
              {guides?.h.map((y) => (
                <line key={`gh${y}`} className="arch-guide" x1={-100000} y1={y} x2={100000} y2={y} />
              ))}

              {/* marquee selection rectangle */}
              {marquee && (
                <rect
                  className="arch-marquee"
                  x={Math.min(marquee.x0, marquee.x1)}
                  y={Math.min(marquee.y0, marquee.y1)}
                  width={Math.abs(marquee.x1 - marquee.x0)}
                  height={Math.abs(marquee.y1 - marquee.y0)}
                />
              )}
            </g>

            {nodes.length === 0 && (
              <text x="50%" y="50%" className="arch-empty" textAnchor="middle">
                Drag a node here to start building
              </text>
            )}
          </svg>

          {/* Foundry-style floating run pill, like "Run workflow" on the
              workflow canvas. Grades the build against the active challenge. */}
          {scenario && !walk && (
            <button className="arch-run" onClick={check} title="Grade your build against the scenario">
              <PlayIcon size={14} /> Run check
            </button>
          )}

          {/* template walkthrough card */}
          {walk && walkStep && (
            <div className="arch-walk">
              <div className="walk-head">
                <span className="walk-count">
                  {walk.step + 1} / {walk.tpl.steps.length}
                </span>
                <strong>{walkStep.title}</strong>
                <button
                  className="walk-close"
                  onClick={() => setWalk(null)}
                  title="Close the walkthrough (Esc)"
                  aria-label="Close walkthrough"
                >
                  <CloseIcon size={14} />
                </button>
              </div>
              <p className="walk-text">{walkStep.text}</p>
              <div className="walk-foot">
                <a
                  className="walk-ref"
                  href={walk.tpl.referenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open the real reference architecture on Microsoft Learn"
                >
                  <ExternalIcon size={12} /> {walk.tpl.referenceLabel}
                </a>
                <div className="walk-nav">
                  <button
                    className="btn small"
                    disabled={walk.step === 0}
                    onClick={() => setWalk({ ...walk, step: walk.step - 1 })}
                  >
                    Back
                  </button>
                  {walk.step < walk.tpl.steps.length - 1 ? (
                    <button
                      className="btn primary small"
                      onClick={() => setWalk({ ...walk, step: walk.step + 1 })}
                    >
                      Next
                    </button>
                  ) : (
                    <button className="btn primary small" onClick={() => setWalk(null)}>
                      Done
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* connection editor */}
          {!walk && editingConn && (
            <div className="arch-details conn">
              <div className="ad-swatch">
                <svg width={26} height={10} aria-hidden="true">
                  <line
                    x1="1"
                    y1="5"
                    x2="25"
                    y2="5"
                    stroke={CONN_KINDS[editingConn.kind].color}
                    strokeWidth={CONN_KINDS[editingConn.kind].width}
                    strokeDasharray={CONN_KINDS[editingConn.kind].dash || undefined}
                  />
                </svg>
              </div>
              <div>
                <div className="ad-name">{CONN_KINDS[editingConn.kind].label} connection</div>
                <p className="ad-blurb">{CONN_KINDS[editingConn.kind].hint}</p>
                <p className="ad-blurb subtle">Pick a different type above, or delete this link.</p>
              </div>
              <button
                className="ad-del"
                title="Delete this connection (or press Delete)"
                onClick={() => removeConn(editingConn.id)}
              >
                ✕
              </button>
            </div>
          )}

          {/* node details: one selected */}
          {!walk && !editingConn && selectedSvc && (
            <div className="arch-details">
              <img src={selectedSvc.icon} alt="" width={28} height={28} />
              <div>
                <div className="ad-name">{selectedSvc.name}</div>
                <div className="ad-cat">{selectedSvc.category}</div>
                <p className="ad-blurb">{selectedSvc.blurb}</p>
              </div>
              <button
                className="ad-del"
                title="Delete (or press Delete)"
                onClick={() => removeNodes(sel)}
              >
                ✕
              </button>
            </div>
          )}

          {/* node details: multi-select */}
          {!walk && !editingConn && !selectedSvc && sel.size > 1 && (
            <div className="arch-details">
              <div>
                <div className="ad-name">{sel.size} services selected</div>
                <p className="ad-blurb">
                  Drag to move them together, arrow keys to nudge, Cmd/Ctrl+D to duplicate.
                </p>
              </div>
              <button
                className="ad-del"
                title="Delete all selected (or press Delete)"
                onClick={() => removeNodes(sel)}
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ---------------- Scenario panel ---------------- */}
      {scenarioOpen && (
        <div
          className={splitDrag === 'scen' ? 'arch-split dragging' : 'arch-split'}
          onPointerDown={startSplit('scen')}
          onDoubleClick={() => resetSplit('scen')}
          title="Drag to resize the challenge panel (double-click to reset)"
        />
      )}
      {scenarioOpen && (
        <aside className="arch-scenario">
          <div className="as-pick">
            <label htmlFor="as-select">Challenge</label>
            <select
              id="as-select"
              value={scenario?.id ?? ''}
              onChange={(e) => pickScenario(e.target.value)}
            >
              <option value="">Free build (no scenario)</option>
              <optgroup label="Challenges">
                {SCENARIOS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </optgroup>
              {aiScenarios.length > 0 && (
                <optgroup label="AI generated">
                  {aiScenarios.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          <button
            className="btn ghost as-generate"
            onClick={() => generateScenario()}
            disabled={aiScenarioLoading}
            title="Have AI write a brand-new exam-style agent scenario"
          >
            <SparkleIcon size={14} />{' '}
            {aiScenarioLoading ? 'Writing a scenario...' : 'New AI scenario'}
          </button>
          {aiScenarioError && <p className="as-ai-error">{aiScenarioError}</p>}

          {!scenario && (
            <div className="as-free">
              <p>
                Pick a challenge to get a scenario, or stay in free build and lay out any
                architecture you like. Drag services from the palette, then drag from a service's
                blue handle to wire it to another. Use the link types above to show data, network,
                identity, event, and monitoring paths.
              </p>
            </div>
          )}

          {scenario && (
            <div className="as-body">
              <span className="as-domain">{domainName(scenario.domain)}</span>
              <h3>{scenario.title}</h3>
              <p className="as-brief">{scenario.brief}</p>

              <button className="btn primary as-check" onClick={check}>
                Check my build
              </button>
              <button className="btn ghost as-explain" onClick={explain}>
                <SparkleIcon size={14} /> Explain my architecture
              </button>

              {result && (
                <div className="as-result">
                  <div className={result.complete ? 'as-verdict ok' : 'as-verdict bad'}>
                    {result.complete
                      ? 'Complete solution. Every requirement is met.'
                      : `Not complete yet. ${result.score}% of requirements met.`}
                  </div>

                  <ul className="as-reqs">
                    {result.requirements.map((r) => (
                      <li key={r.requirement.id} className={r.met ? 'met' : 'missing'}>
                        <span className="as-tick">{r.met ? '✓' : '○'}</span>
                        <div>
                          <div className="as-req-label">{r.requirement.label}</div>
                          {r.met ? (
                            <div className="as-met-by">Met by {r.metBy.join(', ')}</div>
                          ) : (
                            <div className="as-hint">{r.requirement.hint}</div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>

                  {result.connectionWarnings.length > 0 && (
                    <div className="as-warn">
                      <strong>Wiring:</strong>
                      <ul>
                        {result.connectionWarnings.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result.avoidWarnings.length > 0 && (
                    <div className="as-warn">
                      <strong>Reconsider:</strong>
                      <ul>
                        {result.avoidWarnings.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result.complete && <div className="as-reference">{scenario.reference}</div>}
                </div>
              )}
            </div>
          )}
        </aside>
      )}
      </div>

      {tplOpen && (
        <Modal title="Reference templates" onClose={() => setTplOpen(false)} wide>
          <p className="tpl-intro">
            Load a known-good architecture onto the canvas, then step through how the data flows.
            You can keep editing the diagram afterward, and undo brings your old canvas back.
          </p>
          <div className="tpl-grid">
            {TEMPLATES.map((t) => (
              <button key={t.id} className="tpl-card" onClick={() => loadTemplate(t)}>
                <div className="tpl-title">{t.title}</div>
                <p className="tpl-tagline">{t.tagline}</p>
                <span className="tpl-meta">
                  {t.nodes.length} services · {t.steps.length}-step walkthrough
                </span>
              </button>
            ))}
          </div>
        </Modal>
      )}

      {explainOpen && (
        <Modal title="Explain my architecture" onClose={() => setExplainOpen(false)} wide>
          {explainLoading && (
            <p className="ai-loading">Reading your diagram and writing it up in plain language...</p>
          )}

          {!explainLoading && explainError === 'not-configured' && (
            <div className="ai-error">
              <p>
                The site's AI isn't reachable right now. You can plug in your own Azure OpenAI
                details instead; they stay in your browser, and the usage bills to your own
                account.
              </p>
              <button
                className="btn-primary"
                onClick={() => {
                  setExplainOpen(false);
                  onOpenSettings();
                }}
              >
                Open settings
              </button>
            </div>
          )}

          {!explainLoading && explainError && explainError !== 'not-configured' && (
            <div className="ai-error">
              <p>{explainError}</p>
            </div>
          )}

          {!explainLoading && !explainError && explainText && (
            <>
              <div className="ai-text">
                {explainText.split('\n').map((line, i) =>
                  line.trim() ? <p key={i}>{line}</p> : null,
                )}
              </div>
              <div className="modal-actions">
                <button className="btn-ghost" onClick={copyExplain}>
                  <CopyIcon size={14} /> {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
