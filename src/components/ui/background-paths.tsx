"use client";

import { motion } from "framer-motion";
import { ArrowRight, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";

function FloatingPaths({ position }: { position: number }) {
  const paths = Array.from({ length: 36 }, (_, i) => ({
    id: i,
    d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${380 - i * 5 * position} -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${152 - i * 5 * position} ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${684 - i * 5 * position} ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
    width: 0.5 + i * 0.03,
  }));

  return (
    <div className="pointer-events-none absolute inset-0">
      <svg className="h-full w-full text-amber-400" viewBox="0 0 696 316" fill="none" aria-hidden="true">
        {paths.map((path) => (
          <motion.path
            key={path.id}
            d={path.d}
            stroke="currentColor"
            strokeWidth={path.width}
            strokeOpacity={0.08 + path.id * 0.02}
            initial={{ pathLength: 0.3, opacity: 0.5 } as never}
            animate={{ pathLength: 1, opacity: [0.25, 0.55, 0.25], pathOffset: [0, 1, 0] } as never}
            transition={{ duration: 20 + (path.id % 10), repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
          />
        ))}
      </svg>
    </div>
  );
}

export function BackgroundPaths({
  title = "CamState FSM",
  subtitle = "Simulasi Sistem Pemilihan dan Pengoperasian Mode pada Kamera Digital",
  onEnter,
}: {
  title?: string;
  subtitle?: string;
  onEnter: () => void;
}) {
  const words = title.split(" ");

  return (
    <div
      onClick={onEnter}
      className="relative flex min-h-screen w-full cursor-pointer select-none items-center justify-center overflow-hidden bg-[#070D1F]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(212,175,55,0.12),transparent_42%)]" />
      <FloatingPaths position={1} />
      <FloatingPaths position={-1} />

      <div className="relative z-10 mx-auto w-full max-w-5xl px-5 text-center sm:px-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }} className="mx-auto max-w-4xl">
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.7 }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-300"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" />
            Simulasi Automata &amp; Sistem Reaktif
          </motion.div>

          <h1 className="mb-7 text-5xl font-black tracking-[-0.08em] text-transparent sm:text-7xl md:text-8xl">
            {words.map((word, wordIndex) => (
              <span key={wordIndex} className="mr-4 inline-block last:mr-0">
                {word.split("").map((letter, letterIndex) => (
                  <motion.span
                    key={`${wordIndex}-${letterIndex}`}
                    initial={{ y: 80, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: wordIndex * 0.1 + letterIndex * 0.03, type: "spring", stiffness: 150, damping: 25 }}
                    className="inline-block bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-500 bg-clip-text"
                  >
                    {letter}
                  </motion.span>
                ))}
              </span>
            ))}
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-xl">{subtitle}</p>

          <div
            onClick={(event) => event.stopPropagation()}
            className="mx-auto inline-block rounded-2xl bg-gradient-to-b from-amber-400/35 to-amber-600/10 p-px shadow-lg shadow-amber-500/10 transition-shadow duration-300 hover:shadow-amber-400/25"
          >
            <Button
              className="group rounded-[1.15rem] border border-amber-400/30 bg-[#0B1530]/90 px-7 py-6 text-lg text-amber-300 backdrop-blur-md hover:-translate-y-0.5 hover:bg-[#101D3D] hover:text-amber-200 sm:px-9"
              variant="ghost"
              size="lg"
              onClick={onEnter}
            >
              <Camera className="h-5 w-5" />
              <span>Mulai Simulasi</span>
              <ArrowRight className="ml-1 h-5 w-5 opacity-70 transition-transform duration-300 group-hover:translate-x-1.5 group-hover:opacity-100" />
            </Button>
          </div>

          <p className="mt-7 text-xs text-slate-500">Ketuk di mana saja atau klik tombol untuk masuk</p>
        </motion.div>
      </div>

      <div className="absolute bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-slate-600">
        <span className="h-px w-10 bg-slate-700" />
        Laboratorium state kamera digital
        <span className="h-px w-10 bg-slate-700" />
      </div>
    </div>
  );
}
