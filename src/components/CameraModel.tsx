import { motion } from "framer-motion";
import {
  Aperture,
  Camera,
  CircleDot,
  Image as ImageIcon,
  Power,
  Settings2,
  SlidersHorizontal,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";

type CameraModelProps = {
  currentState: string;
  onEvent: (event: string) => void;
  canTrigger: (event: string) => boolean;
};

type HotspotProps = {
  label: string;
  helper: string;
  event: string;
  icon: typeof Power;
  position: string;
  canTrigger: boolean;
  onEvent: (event: string) => void;
};

function Hotspot({ label, helper, event, icon: Icon, position, canTrigger, onEvent }: HotspotProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onEvent(event)}
      className={cn("camera-hotspot absolute z-30 flex items-center gap-2 text-left", position, !canTrigger && "camera-hotspot-muted")}
      aria-label={`${label}: ${helper}`}
      title={`${label} — ${helper}`}
    >
      <span className="camera-hotspot-dot"><Icon className="h-3.5 w-3.5" /></span>
      <span className="camera-hotspot-copy"><strong>{label}</strong><small>{helper}</small></span>
    </motion.button>
  );
}

function CameraButton({ children, label, active = false, onClick }: { children: React.ReactNode; label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className={cn("camera-physical-button", active && "camera-physical-button-active")}>
      {children}
    </button>
  );
}

export function CameraModel({ currentState, onEvent, canTrigger }: CameraModelProps) {
  const isOff = currentState === "OFF";
  const isVideo = currentState === "VIDEO";
  const stateLabel: Record<string, string> = {
    OFF: "KAMERA MATI",
    AUTO: "MODE AUTO",
    MANUAL: "MODE MANUAL",
    VIDEO: "MODE VIDEO",
    CAPTURE: "MEMOTRET",
    PLAYBACK: "PLAYBACK",
    SETTINGS: "PENGATURAN",
  };

  return (
    <section className="glass-panel camera-console relative min-h-[560px] overflow-hidden rounded-2xl p-4 sm:p-5">
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-amber-300/80">Simulator kamera / tampilan 3D</p>
          <h3 className="mt-1 text-sm font-bold text-slate-100">Model kamera digital</h3>
          <p className="mt-1 max-w-md text-[11px] leading-relaxed text-slate-500">Klik tombol pada badan kamera atau gunakan kontrol di panel kiri.</p>
        </div>
        <span className="rounded-lg border border-amber-400/20 bg-amber-400/10 px-2 py-1 font-mono text-[9px] text-amber-300">TAMPILAN BELAKANG</span>
      </div>

      <div className="camera-stage relative mx-auto mt-2 h-[430px] max-w-[820px]">
        <div className="camera-stage-floor" />
        <div className="camera-model absolute left-1/2 top-1/2 h-[260px] w-[520px] -translate-x-1/2 -translate-y-1/2 sm:h-[285px] sm:w-[580px]">
          <div className="camera-body-depth" />
          <div className="camera-top-plate" />
          <div className="camera-viewfinder"><span /></div>
          <div className="camera-screen-frame">
            <div className="camera-screen">
              <div className="flex items-center justify-between border-b border-white/10 pb-2 font-mono text-[8px] text-slate-500"><span>CAMSTATE / LIVE</span><span>{isOff ? "STANDBY" : "REC READY"}</span></div>
              <div className="flex flex-1 flex-col items-center justify-center text-center"><div className={cn("mb-2 grid h-12 w-12 place-items-center rounded-full border", isOff ? "border-slate-600 bg-slate-800/60 text-slate-500" : "border-amber-300/50 bg-amber-400/10 text-amber-300")}><Aperture className="h-6 w-6" /></div><span className={cn("font-mono text-xl font-bold tracking-[0.16em]", isOff ? "text-slate-500" : "text-amber-200")}>{currentState}</span><span className="mt-1 text-[9px] uppercase tracking-[0.2em] text-slate-500">{stateLabel[currentState] ?? "STATE KAMERA"}</span></div>
              <div className="flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[8px] text-slate-500"><span>ISO 200</span><span>1/125</span><span>F 2.8</span></div>
            </div>
          </div>
          <div className="camera-grip" />
          <div className="camera-right-cluster">
            <CameraButton label="Kembali ke kamera" onClick={() => onEvent("EXIT_TO_CAMERA")}><span className="text-[9px]">MENU</span></CameraButton>
            <CameraButton label="Buka pengaturan" onClick={() => onEvent("OPEN_SETTINGS")}><Settings2 className="h-3 w-3" /></CameraButton>
            <div className="camera-dpad"><span>▲</span><span>OK</span><span>▼</span></div>
          </div>
          <div className="camera-left-cluster"><CameraButton label="Lihat hasil tangkapan" onClick={() => onEvent("OPEN_PLAYBACK")}><ImageIcon className="h-3.5 w-3.5" /></CameraButton><CameraButton label="Ganti ke mode video" active={isVideo} onClick={() => onEvent("SELECT_VIDEO")}><Video className="h-3.5 w-3.5" /></CameraButton></div>
          <div className="camera-mode-dial" onClick={() => onEvent("SELECT_AUTO")} role="button" tabIndex={0} aria-label="Pilih mode Auto" title="Pilih mode Auto"><span>A</span><span>M</span><span>V</span><i /></div>
          <button className="camera-shutter" onClick={() => onEvent("SHUTTER_PRESS")} aria-label="Tekan shutter" title="Tekan shutter"><CircleDot className="h-5 w-5" /></button>
          <div className="camera-brand">CAMERA <span>FSM</span></div>
        </div>

        <Hotspot label="Daya" helper={isOff ? "Nyalakan kamera" : "Matikan kamera"} event={isOff ? "POWER_ON" : "POWER_OFF"} icon={Power} position="left-0 top-[34%]" canTrigger={canTrigger(isOff ? "POWER_ON" : "POWER_OFF")} onEvent={onEvent} />
        <Hotspot label="Mode Auto" helper="Pilih Auto" event="SELECT_AUTO" icon={SlidersHorizontal} position="right-0 top-[19%]" canTrigger={canTrigger("SELECT_AUTO")} onEvent={onEvent} />
        <Hotspot label="Shutter" helper="Ambil foto" event="SHUTTER_PRESS" icon={CircleDot} position="right-[1%] bottom-[22%]" canTrigger={canTrigger("SHUTTER_PRESS")} onEvent={onEvent} />
        <Hotspot label="Playback" helper="Lihat foto" event="OPEN_PLAYBACK" icon={ImageIcon} position="left-[4%] bottom-[12%]" canTrigger={canTrigger("OPEN_PLAYBACK")} onEvent={onEvent} />
        <Hotspot label="Pengaturan" helper="Buka menu kamera" event="OPEN_SETTINGS" icon={Settings2} position="right-[4%] bottom-[4%]" canTrigger={canTrigger("OPEN_SETTINGS")} onEvent={onEvent} />
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
        <div className="flex items-center gap-2 text-[10px] text-slate-500"><Camera className="h-3.5 w-3.5 text-amber-400/70" /> Model kamera belakang dengan tombol hotspot interaktif</div>
        <div className="flex items-center gap-2 font-mono text-[9px] text-slate-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> STATE: {currentState}</div>
      </div>
    </section>
  );
}
