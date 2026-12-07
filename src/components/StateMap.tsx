import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type StateMapProps = { currentState: string };

type Node = { id: string; label: string; x: number; y: number; color: string };

const NODES: Node[] = [
  { id: "OFF", label: "Kamera Mati", x: 92, y: 170, color: "#94a3b8" },
  { id: "AUTO", label: "Mode Auto", x: 278, y: 78, color: "#fcd34d" },
  { id: "MANUAL", label: "Mode Manual", x: 488, y: 70, color: "#7dd3fc" },
  { id: "VIDEO", label: "Mode Video", x: 488, y: 205, color: "#c4b5fd" },
  { id: "CAPTURE", label: "Memotret", x: 278, y: 282, color: "#6ee7b7" },
  { id: "PLAYBACK", label: "Playback", x: 700, y: 78, color: "#67e8f9" },
  { id: "SETTINGS", label: "Pengaturan", x: 700, y: 222, color: "#fda4af" },
];

const EDGES: Array<[string, string, string]> = [
  ["OFF", "AUTO", "POWER_ON"],
  ["AUTO", "OFF", "POWER_OFF"],
  ["AUTO", "MANUAL", "SELECT_MANUAL"],
  ["MANUAL", "AUTO", "SELECT_AUTO"],
  ["AUTO", "VIDEO", "SELECT_VIDEO"],
  ["VIDEO", "AUTO", "SELECT_AUTO"],
  ["MANUAL", "VIDEO", "SELECT_VIDEO"],
  ["VIDEO", "MANUAL", "SELECT_MANUAL"],
  ["AUTO", "CAPTURE", "SHUTTER_PRESS"],
  ["MANUAL", "CAPTURE", "SHUTTER_PRESS"],
  ["VIDEO", "CAPTURE", "SHUTTER_PRESS"],
  ["CAPTURE", "AUTO", "CAPTURE_COMPLETE"],
  ["AUTO", "PLAYBACK", "OPEN_PLAYBACK"],
  ["CAPTURE", "PLAYBACK", "OPEN_PLAYBACK"],
  ["AUTO", "SETTINGS", "OPEN_SETTINGS"],
  ["PLAYBACK", "AUTO", "EXIT_TO_CAMERA"],
  ["SETTINGS", "AUTO", "EXIT_TO_CAMERA"],
];

export function StateMap({ currentState }: StateMapProps) {
  const nodeById = Object.fromEntries(NODES.map((node) => [node.id, node])) as Record<string, Node>;
  return (
    <section className="glass-panel scanline relative overflow-hidden rounded-2xl p-4 sm:p-5">
      <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-3">
        <div><p className="eyebrow">Peta relasi state kamera</p><h3 className="mt-1 text-sm font-bold text-slate-100">Jalur perpindahan FSM</h3></div>
        <div className="flex items-center gap-2 rounded-lg border border-amber-400/15 bg-amber-400/5 px-2.5 py-1.5 font-mono text-[9px] text-amber-300"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" /> STATE AKTIF: {currentState}</div>
      </div>
      <div className="simulator-grid absolute inset-0 opacity-50" />
      <div className="relative z-10 overflow-x-auto rounded-xl border border-white/[0.05] bg-[#0B1530]/35">
        <svg className="h-[330px] min-w-[790px] w-full" viewBox="0 0 790 340" role="img" aria-label="Peta relasi state kamera digital">
          <defs><marker id="stateArrowGold" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#f59e0b" /></marker><marker id="stateArrowMuted" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#52627e" /></marker></defs>
          {EDGES.map(([fromId, toId, event]) => { const from = nodeById[fromId]; const to = nodeById[toId]; const dx = to.x - from.x; const dy = to.y - from.y; const length = Math.max(Math.sqrt(dx * dx + dy * dy), 1); const startX = from.x + (dx / length) * 55; const startY = from.y + (dy / length) * 31; const endX = to.x - (dx / length) * 55; const endY = to.y - (dy / length) * 31; const active = fromId === currentState; const midX = (startX + endX) / 2; const midY = (startY + endY) / 2; return <g key={`${fromId}-${toId}-${event}`} opacity={active || toId === currentState ? 1 : 0.25}><line x1={startX} y1={startY} x2={endX} y2={endY} stroke={active ? "#f59e0b" : "#52627e"} strokeWidth={active ? 1.8 : 1} strokeDasharray={active ? undefined : "4 5"} markerEnd={`url(#${active ? "stateArrowGold" : "stateArrowMuted"})`} /><rect x={midX - 31} y={midY - 7} width="62" height="14" rx="4" fill="#0B1530" stroke={active ? "rgba(245,158,11,.35)" : "rgba(148,163,184,.12)"} /><text x={midX} y={midY + 2.5} textAnchor="middle" fill={active ? "#fcd34d" : "#64748b"} fontSize="6.5" fontFamily="JetBrains Mono, monospace">{event}</text></g>; })}
          {NODES.map((node) => { const active = node.id === currentState; return <motion.g key={node.id} animate={{ scale: active ? 1.06 : 1 }} transition={{ type: "spring", stiffness: 280, damping: 22 }} style={{ transformOrigin: `${node.x}px ${node.y}px` }}><rect x={node.x - 52} y={node.y - 29} width="104" height="58" rx="12" fill={active ? "rgba(245,158,11,.16)" : "rgba(16,29,61,.95)"} stroke={active ? "#f59e0b" : `${node.color}55`} strokeWidth={active ? 1.8 : 1} /><circle cx={node.x - 35} cy={node.y - 10} r="6" fill={active ? "#f59e0b" : node.color} /><text x={node.x - 23} y={node.y - 7} fill={active ? "#fcd34d" : "#f8fafc"} fontSize="10" fontWeight="700" fontFamily="Inter, sans-serif">{node.id}</text><text x={node.x - 35} y={node.y + 12} fill={active ? "#fef3c7" : "#94a3b8"} fontSize="7.5" fontFamily="Inter, sans-serif">{node.label}</text><text x={node.x - 35} y={node.y + 23} fill={active ? "#f59e0b" : "#64748b"} fontSize="6.5" fontFamily="JetBrains Mono, monospace">{active ? "● AKTIF" : "SIAP"}</text></motion.g>; })}
        </svg>
      </div>
      <div className="relative z-10 mt-3 flex items-center justify-between text-[10px] text-slate-500"><span>Garis emas menunjukkan event dari state aktif.</span><span className="font-mono text-slate-600">{EDGES.length} TRANSISI</span></div>
    </section>
  );
}
