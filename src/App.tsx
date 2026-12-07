import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  Aperture,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  CircleDot,
  Clock3,
  Cog,
  Command,
  Film,
  Home,
  Image as ImageIcon,
  Info,
  Keyboard,
  Lightbulb,
  ListRestart,
  LockKeyhole,
  MousePointer2,
  Power,
  RefreshCcw,
  RotateCcw,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Target,
  Video,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { BackgroundPaths } from "@/components/ui/background-paths";
import { CameraModel } from "@/components/CameraModel";
import { StateMap } from "@/components/StateMap";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type StateId = "OFF" | "AUTO" | "MANUAL" | "VIDEO" | "CAPTURE" | "PLAYBACK" | "SETTINGS";
type EventId =
  | "POWER_ON"
  | "POWER_OFF"
  | "SELECT_AUTO"
  | "SELECT_MANUAL"
  | "SELECT_VIDEO"
  | "SHUTTER_PRESS"
  | "CAPTURE_COMPLETE"
  | "OPEN_PLAYBACK"
  | "EXIT_TO_CAMERA"
  | "OPEN_SETTINGS";
type LogResult = "accepted" | "rejected" | "info";

type StateMeta = {
  id: StateId;
  label: string;
  short: string;
  detail: string;
  icon: LucideIcon;
  position: { x: number; y: number };
  accent: string;
};

type Transition = {
  from: StateId;
  event: EventId;
  to: StateId;
  label: string;
};

type LogEntry = {
  id: number;
  event: string;
  from: string;
  to: string;
  time: string;
  result: LogResult;
  note?: string;
};

const STATE_META: Record<StateId, StateMeta> = {
  OFF: { id: "OFF", label: "Kamera Mati", short: "OFF", detail: "Menunggu daya diaktifkan", icon: Power, position: { x: 105, y: 208 }, accent: "slate" },
  AUTO: { id: "AUTO", label: "Mode Auto", short: "AUTO", detail: "Pemilihan parameter otomatis", icon: Aperture, position: { x: 304, y: 100 }, accent: "amber" },
  MANUAL: { id: "MANUAL", label: "Mode Manual", short: "MANUAL", detail: "Kontrol exposure oleh pengguna", icon: SlidersHorizontal, position: { x: 520, y: 70 }, accent: "sky" },
  VIDEO: { id: "VIDEO", label: "Mode Video", short: "VIDEO", detail: "Merekam gambar bergerak", icon: Video, position: { x: 520, y: 225 }, accent: "violet" },
  CAPTURE: { id: "CAPTURE", label: "Memotret", short: "CAPTURE", detail: "Shutter sedang diproses", icon: Camera, position: { x: 300, y: 330 }, accent: "emerald" },
  PLAYBACK: { id: "PLAYBACK", label: "Playback", short: "PLAYBACK", detail: "Meninjau hasil tangkapan", icon: ImageIcon, position: { x: 720, y: 95 }, accent: "cyan" },
  SETTINGS: { id: "SETTINGS", label: "Pengaturan", short: "SETTINGS", detail: "Mengubah konfigurasi kamera", icon: Settings2, position: { x: 720, y: 245 }, accent: "rose" },
};

const TRANSITIONS: Transition[] = [
  { from: "OFF", event: "POWER_ON", to: "AUTO", label: "Nyalakan kamera" },
  { from: "AUTO", event: "POWER_OFF", to: "OFF", label: "Matikan kamera" },
  { from: "MANUAL", event: "POWER_OFF", to: "OFF", label: "Matikan kamera" },
  { from: "VIDEO", event: "POWER_OFF", to: "OFF", label: "Matikan kamera" },
  { from: "PLAYBACK", event: "POWER_OFF", to: "OFF", label: "Matikan kamera" },
  { from: "SETTINGS", event: "POWER_OFF", to: "OFF", label: "Matikan kamera" },
  { from: "AUTO", event: "SELECT_MANUAL", to: "MANUAL", label: "Pilih Manual" },
  { from: "AUTO", event: "SELECT_VIDEO", to: "VIDEO", label: "Pilih Video" },
  { from: "MANUAL", event: "SELECT_AUTO", to: "AUTO", label: "Pilih Auto" },
  { from: "MANUAL", event: "SELECT_VIDEO", to: "VIDEO", label: "Pilih Video" },
  { from: "VIDEO", event: "SELECT_AUTO", to: "AUTO", label: "Pilih Auto" },
  { from: "VIDEO", event: "SELECT_MANUAL", to: "MANUAL", label: "Pilih Manual" },
  { from: "AUTO", event: "SHUTTER_PRESS", to: "CAPTURE", label: "Tekan shutter" },
  { from: "MANUAL", event: "SHUTTER_PRESS", to: "CAPTURE", label: "Tekan shutter" },
  { from: "VIDEO", event: "SHUTTER_PRESS", to: "CAPTURE", label: "Tekan shutter" },
  { from: "CAPTURE", event: "CAPTURE_COMPLETE", to: "AUTO", label: "Selesai memotret" },
  { from: "CAPTURE", event: "OPEN_PLAYBACK", to: "PLAYBACK", label: "Lihat hasil" },
  { from: "AUTO", event: "OPEN_PLAYBACK", to: "PLAYBACK", label: "Lihat hasil" },
  { from: "MANUAL", event: "OPEN_PLAYBACK", to: "PLAYBACK", label: "Lihat hasil" },
  { from: "VIDEO", event: "OPEN_PLAYBACK", to: "PLAYBACK", label: "Lihat hasil" },
  { from: "PLAYBACK", event: "EXIT_TO_CAMERA", to: "AUTO", label: "Kembali ke kamera" },
  { from: "SETTINGS", event: "EXIT_TO_CAMERA", to: "AUTO", label: "Kembali ke kamera" },
  { from: "AUTO", event: "OPEN_SETTINGS", to: "SETTINGS", label: "Buka pengaturan" },
  { from: "MANUAL", event: "OPEN_SETTINGS", to: "SETTINGS", label: "Buka pengaturan" },
  { from: "VIDEO", event: "OPEN_SETTINGS", to: "SETTINGS", label: "Buka pengaturan" },
];

const EVENT_LABELS: Record<EventId, string> = {
  POWER_ON: "POWER_ON",
  POWER_OFF: "POWER_OFF",
  SELECT_AUTO: "SELECT_AUTO",
  SELECT_MANUAL: "SELECT_MANUAL",
  SELECT_VIDEO: "SELECT_VIDEO",
  SHUTTER_PRESS: "SHUTTER_PRESS",
  CAPTURE_COMPLETE: "CAPTURE_COMPLETE",
  OPEN_PLAYBACK: "OPEN_PLAYBACK",
  EXIT_TO_CAMERA: "EXIT_TO_CAMERA",
  OPEN_SETTINGS: "OPEN_SETTINGS",
};

const CONTROL_ACTIONS: Array<{ event: EventId; label: string; description: string; icon: LucideIcon; tone: string }> = [
  { event: "POWER_ON", label: "Nyalakan kamera", description: "OFF → AUTO", icon: Power, tone: "amber" },
  { event: "POWER_OFF", label: "Matikan kamera", description: "→ OFF", icon: Power, tone: "rose" },
  { event: "SELECT_AUTO", label: "Pilih mode Auto", description: "→ AUTO", icon: Aperture, tone: "amber" },
  { event: "SELECT_MANUAL", label: "Pilih mode Manual", description: "→ MANUAL", icon: SlidersHorizontal, tone: "sky" },
  { event: "SELECT_VIDEO", label: "Pilih mode Video", description: "→ VIDEO", icon: Video, tone: "violet" },
  { event: "SHUTTER_PRESS", label: "Tekan shutter", description: "→ CAPTURE", icon: CircleDot, tone: "emerald" },
  { event: "OPEN_PLAYBACK", label: "Lihat hasil tangkapan", description: "→ PLAYBACK", icon: ImageIcon, tone: "cyan" },
  { event: "OPEN_SETTINGS", label: "Buka pengaturan", description: "→ SETTINGS", icon: Settings2, tone: "rose" },
  { event: "EXIT_TO_CAMERA", label: "Kembali ke kamera", description: "→ AUTO", icon: ArrowLeft, tone: "slate" },
  { event: "CAPTURE_COMPLETE", label: "Selesai memotret", description: "→ AUTO", icon: Check, tone: "emerald" },
];

const INITIAL_LOG: LogEntry[] = [
  { id: 0, event: "SYSTEM_INIT", from: "—", to: "OFF", time: "22:39:09", result: "info", note: "Mesin FSM siap menerima event" },
];

function nowTime() {
  return new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date());
}

function accentClass(accent: string, active = false) {
  const map: Record<string, string> = {
    amber: active ? "border-amber-300/80 bg-amber-400/15 text-amber-200" : "border-amber-400/25 bg-amber-400/5 text-amber-300",
    sky: active ? "border-sky-300/80 bg-sky-400/15 text-sky-200" : "border-sky-400/25 bg-sky-400/5 text-sky-300",
    violet: active ? "border-violet-300/80 bg-violet-400/15 text-violet-200" : "border-violet-400/25 bg-violet-400/5 text-violet-300",
    emerald: active ? "border-emerald-300/80 bg-emerald-400/15 text-emerald-200" : "border-emerald-400/25 bg-emerald-400/5 text-emerald-300",
    cyan: active ? "border-cyan-300/80 bg-cyan-400/15 text-cyan-200" : "border-cyan-400/25 bg-cyan-400/5 text-cyan-300",
    rose: active ? "border-rose-300/80 bg-rose-400/15 text-rose-200" : "border-rose-400/25 bg-rose-400/5 text-rose-300",
    slate: active ? "border-slate-300/80 bg-slate-400/15 text-slate-100" : "border-slate-400/25 bg-slate-400/5 text-slate-300",
  };
  return map[accent] ?? map.slate;
}

function StatePill({ state, active = false, compact = false }: { state: StateId; active?: boolean; compact?: boolean }) {
  const meta = STATE_META[state];
  const Icon = meta.icon;
  return (
    <div className={cn("inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5", accentClass(meta.accent, active), compact && "px-2 py-1")}>
      <Icon className={cn(compact ? "h-3 w-3" : "h-3.5 w-3.5")} />
      <span className={cn("font-mono text-[10px] font-semibold tracking-[0.12em]", compact && "text-[9px]")}>{meta.short}</span>
    </div>
  );
}

function ResultBanner({ result }: { result: { kind: LogResult; title: string; message: string } }) {
  if (result.kind === "info") {
    return <div className="rounded-xl border border-slate-700/60 bg-slate-900/25 p-3 text-sm text-slate-300"><div className="flex items-center gap-2 font-semibold text-slate-200"><Info className="h-4 w-4 text-amber-300" /> {result.title}</div><p className="mt-1 text-xs leading-relaxed text-slate-500">{result.message}</p></div>;
  }
  const accepted = result.kind === "accepted";
  return (
    <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className={cn("rounded-xl border p-3", accepted ? "border-emerald-400/30 bg-emerald-400/10" : "border-red-400/30 bg-red-400/10")}>
      <div className={cn("flex items-center gap-2 text-sm font-semibold", accepted ? "text-emerald-200" : "text-red-200")}>
        {accepted ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
        {result.title}
      </div>
      <p className={cn("mt-1 text-xs leading-relaxed", accepted ? "text-emerald-200/65" : "text-red-200/65")}>{result.message}</p>
    </motion.div>
  );
}

function Simulator({ onHome }: { onHome: () => void }) {
  const [currentState, setCurrentState] = useState<StateId>("OFF");
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOG);
  const [lastResult, setLastResult] = useState({ kind: "info" as LogResult, title: "FSM siap disimulasikan", message: "Pilih sebuah event untuk menguji aturan transisi kamera digital." });
  const activeMeta = STATE_META[currentState];
  const acceptedCount = logs.filter((log) => log.result === "accepted").length;
  const rejectedCount = logs.filter((log) => log.result === "rejected").length;
  const possibleTransitions = TRANSITIONS.filter((transition) => transition.from === currentState);

  const dispatch = (event: EventId) => {
    const transition = TRANSITIONS.find((item) => item.from === currentState && item.event === event);
    const time = nowTime();
    if (transition) {
      setCurrentState(transition.to);
      setLogs((previous) => [
        { id: Date.now(), event: EVENT_LABELS[event], from: currentState, to: transition.to, time, result: "accepted", note: transition.label },
        ...previous,
      ]);
      setLastResult({ kind: "accepted", title: "Transisi diterima", message: `${EVENT_LABELS[event]} mengubah state ${currentState} menjadi ${transition.to}.` });
    } else {
      setLogs((previous) => [
        { id: Date.now(), event: EVENT_LABELS[event], from: currentState, to: currentState, time, result: "rejected", note: "Event tidak tersedia pada state ini" },
        ...previous,
      ]);
      setLastResult({ kind: "rejected", title: "Event ditolak FSM", message: `${EVENT_LABELS[event]} tidak memiliki transisi valid dari state ${currentState}.` });
    }
  };

  const resetSimulation = () => {
    setCurrentState("OFF");
    setLogs([{ ...INITIAL_LOG[0], id: Date.now(), time: nowTime() }]);
    setLastResult({ kind: "info", title: "Simulasi direset", message: "Mesin kembali ke state awal OFF." });
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#070D1F] text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_48%_-10%,rgba(245,158,11,0.11),transparent_32%),radial-gradient(circle_at_100%_100%,rgba(30,64,175,0.11),transparent_28%)]" />
      <div className="relative mx-auto min-h-screen max-w-[1680px] px-4 pb-7 sm:px-6 lg:px-8">
        <header className="flex min-h-[84px] items-center justify-between border-b border-white/[0.07] py-4">
          <div className="flex items-center gap-4">
            <div className="relative grid h-11 w-11 place-items-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300 shadow-gold-sm">
              <Aperture className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-slate-100">CamState <span className="text-amber-400">FSM</span></h1>
                <span className="hidden rounded-md border border-amber-400/20 bg-amber-400/5 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-amber-300/80 sm:inline-flex">LAB / 01</span>
              </div>
              <p className="mt-0.5 text-[10px] text-slate-500">Laboratorium state kamera digital</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 sm:flex"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Simulasi aktif</div>
            <Button onClick={resetSimulation} variant="outline" size="sm"><RotateCcw className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Reset</span></Button>
            <Button onClick={onHome} variant="ghost" size="sm" className="text-slate-400"><Home className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Beranda</span></Button>
          </div>
        </header>

        <main className="pt-6">
          <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-amber-300"><Activity className="h-4 w-4" /><span className="eyebrow text-amber-300/80">Finite State Machine / Jejak Langsung</span></div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">Simulasi Kamera Digital</h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">Gunakan tombol pada model kamera 3D untuk menyalakan kamera, memilih mode, memotret, dan melihat hasilnya.</p>
            </div>
            <div className="flex items-center gap-5 text-right">
              <div><p className="eyebrow">Diterima</p><p className="mt-1 font-mono text-xl font-semibold text-emerald-300">{String(acceptedCount).padStart(2, "0")}</p></div>
              <div><p className="eyebrow">Ditolak</p><p className="mt-1 font-mono text-xl font-semibold text-red-300">{String(rejectedCount).padStart(2, "0")}</p></div>
              <div><p className="eyebrow">State aktif</p><p className="mt-1 font-mono text-xl font-semibold text-amber-300">{activeMeta.short}</p></div>
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-[270px_minmax(0,1fr)_310px]">
            <aside className="space-y-5">
              <section className="glass-panel rounded-2xl p-4">
                <div className="mb-4 flex items-center justify-between"><div><p className="eyebrow">State aktif</p><h3 className="mt-1 text-lg font-bold text-slate-100">{activeMeta.label}</h3></div><div className={cn("grid h-11 w-11 place-items-center rounded-xl border", accentClass(activeMeta.accent, true))}><activeMeta.icon className="h-5 w-5" /></div></div>
                <div className="rounded-xl border border-amber-400/10 bg-[#0B1530]/75 p-3"><div className="flex items-center justify-between"><span className="eyebrow">Identitas state</span><span className="font-mono text-xs font-semibold text-amber-300">{activeMeta.short}</span></div><p className="mt-2 text-xs leading-relaxed text-slate-400">{activeMeta.detail}</p></div>
                <div className="mt-3 flex items-center gap-2 text-[10px] text-slate-500"><LockKeyhole className="h-3 w-3 text-amber-400/70" /> State dikunci oleh mesin transisi</div>
              </section>

              <section className="glass-panel rounded-2xl p-4">
                <div className="mb-3 flex items-center justify-between"><div><p className="eyebrow">Pengendali event</p><h3 className="mt-1 text-sm font-bold text-slate-100">Kirim event kamera</h3></div><Keyboard className="h-4 w-4 text-slate-500" /></div>
                <div className="space-y-1.5">
                  {CONTROL_ACTIONS.map((action) => {
                    const Icon = action.icon;
                    const valid = possibleTransitions.some((item) => item.event === action.event);
                    return <button key={action.event} onClick={() => dispatch(action.event)} className={cn("group flex w-full items-center justify-between rounded-xl border border-transparent px-2.5 py-2 text-left transition-all hover:border-amber-400/20 hover:bg-amber-400/5", valid ? "text-slate-200" : "text-slate-500")}><span className="flex min-w-0 items-center gap-2.5"><span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-lg border", valid ? accentClass(action.tone) : "border-slate-700/60 bg-slate-800/30 text-slate-600")}><Icon className="h-3.5 w-3.5" /></span><span className="min-w-0"><span className="block truncate text-[11px] font-medium">{action.label}</span><span className="mt-0.5 block font-mono text-[9px] text-slate-600">{action.description}</span></span></span><ArrowRight className="h-3 w-3 shrink-0 text-slate-700 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-300" /></button>;
                  })}
                </div>
              </section>

              <section className="hidden rounded-2xl border border-amber-400/15 bg-amber-400/5 p-4 lg:block"><div className="flex items-start gap-3"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /><div><p className="text-xs font-semibold text-amber-200">Cara kerja</p><p className="mt-1.5 text-[11px] leading-relaxed text-amber-100/55">Event valid akan memindahkan state. Event yang tidak tersedia pada state aktif dicatat sebagai penolakan FSM.</p></div></div></section>
            </aside>

            <div className="space-y-5">
              <CameraModel currentState={currentState} onEvent={(event) => dispatch(event as EventId)} canTrigger={(event) => possibleTransitions.some((item) => item.event === event)} />
              <StateMap currentState={currentState} />
            </div>

            <aside className="space-y-5">
              <section className="glass-panel rounded-2xl p-4"><div className="mb-3 flex items-center justify-between"><div><p className="eyebrow">Feedback transisi</p><h3 className="mt-1 text-sm font-bold text-slate-100">Status event terakhir</h3></div><Zap className="h-4 w-4 text-amber-300" /></div><ResultBanner result={lastResult} /><div className="mt-4 grid grid-cols-2 gap-2"><div className="rounded-xl border border-emerald-400/15 bg-emerald-400/5 p-2.5"><p className="eyebrow text-emerald-300/60">Transisi valid</p><p className="mt-1 font-mono text-lg text-emerald-300">{possibleTransitions.length}</p></div><div className="rounded-xl border border-amber-400/15 bg-amber-400/5 p-2.5"><p className="eyebrow text-amber-300/60">Event dalam aturan</p><p className="mt-1 font-mono text-lg text-amber-300">{TRANSITIONS.length}</p></div></div></section>

              <section className="glass-panel flex min-h-[390px] flex-col rounded-2xl p-4"><div className="mb-3 flex items-center justify-between"><div><p className="eyebrow">Jejak event / log sesi</p><h3 className="mt-1 text-sm font-bold text-slate-100">Log simulasi</h3></div><div className="flex items-center gap-2 text-slate-500"><Clock3 className="h-3.5 w-3.5" /><span className="font-mono text-[9px]">LANGSUNG</span></div></div><div className="terminal-scrollbar flex-1 space-y-2 overflow-y-auto pr-1">{logs.map((log, index) => <motion.div layout key={log.id} className={cn("rounded-xl border p-2.5", index === 0 ? "border-amber-400/20 bg-amber-400/[0.045]" : "border-white/[0.06] bg-[#0B1530]/45")}><div className="flex items-start justify-between gap-2"><span className={cn("flex items-center gap-1.5 font-mono text-[9px] font-semibold", log.result === "accepted" ? "text-emerald-300" : log.result === "rejected" ? "text-red-300" : "text-slate-400")}><span className={cn("h-1.5 w-1.5 rounded-full", log.result === "accepted" ? "bg-emerald-400" : log.result === "rejected" ? "bg-red-400" : "bg-slate-500")} />{log.event}</span><span className="font-mono text-[9px] text-slate-600">{log.time}</span></div><div className="mt-2 flex items-center gap-1.5"><StatePill state={log.from === "—" ? "OFF" : log.from as StateId} compact /><ArrowRight className="h-3 w-3 text-slate-600" /><StatePill state={log.to === "—" ? "OFF" : log.to as StateId} compact active={log.result === "accepted"} /></div><p className="mt-2 text-[10px] leading-relaxed text-slate-500">{log.note}</p></motion.div>)}</div><div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3"><span className="font-mono text-[9px] text-slate-600">{logs.length} CATATAN</span><button onClick={() => setLogs([])} className="text-[10px] text-slate-500 transition-colors hover:text-amber-300">Bersihkan log</button></div></section>
            </aside>
          </div>

          <footer className="mt-6 flex flex-col justify-between gap-2 border-t border-white/[0.06] pt-4 text-[10px] text-slate-600 sm:flex-row sm:items-center"><div className="flex items-center gap-2"><Command className="h-3 w-3 text-amber-400/60" /> <span>CAMSTATE_FSM / SIMULATOR INTERAKTIF</span></div><div className="flex items-center gap-4"><span className="flex items-center gap-1.5"><CircleDot className="h-3 w-3 text-emerald-400" /> Mesin FSM online</span><span>v1.0.0</span></div></footer>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [isStarted, setIsStarted] = useState(false);
  return <AnimatePresence mode="wait">{!isStarted ? <motion.div key="welcome" initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.55 }}><BackgroundPaths onEnter={() => setIsStarted(true)} /></motion.div> : <motion.div key="simulator" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}><Simulator onHome={() => setIsStarted(false)} /></motion.div>}</AnimatePresence>;
}
