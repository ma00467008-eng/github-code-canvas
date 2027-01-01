import type { CSSProperties, ReactNode } from "react";
import { X, Check } from "lucide-react";

/*
 * WinGo Win / Loss popup — matched to the 92Glory reference screenshots.
 * Everything is laid out on a 512-unit-wide design grid and scaled with the
 * popup width (container query units), so it keeps the exact same
 * proportions on every phone: ~71% of the screen width, capped at 360px.
 */
const u = (n: number) => `${(n * 100) / 512}cqw`;

export function ResultChip({ bg, round, children }: { bg: string; round?: boolean; children: ReactNode }) {
  return (
    <span
      className="inline-flex items-center justify-center font-medium text-white whitespace-nowrap shrink-0"
      style={{
        background: bg,
        height: u(42),
        minWidth: round ? u(38) : undefined,
        padding: round ? `0 ${u(8)}` : `0 ${u(16)}`,
        borderRadius: round ? "999px" : u(8),
        fontSize: u(23),
        lineHeight: 1,
      }}
    >
      {children}
    </span>
  );
}

type Props = {
  won: boolean;
  amount: string;
  label: string;
  period: string;
  results: ReactNode;
  autoClose: boolean;
  onToggleAuto: () => void;
  onClose: () => void;
};

const WIN = {
  card: "linear-gradient(180deg,#F58455 0%,#EC5F3F 45%,#DC3A2D 100%)",
  rimTop: "rgba(255,200,160,.85)",
  title: "#FFFFFF",
  titleShadow: "0 2px 0 rgba(150,30,10,.35)",
  sub: "#FFF1EA",
  slotRim: "linear-gradient(180deg,#FFB98E,#F08A5A)",
  slotIn: "linear-gradient(180deg,#8E1208,#B8261A)",
  ticketMain: "#DB4B3E",
  ticketSub: "#7A7F8C",
  dots: "#D9372A",
  medalRim: ["#FFE7A0", "#F3A43B", "#C76B12"],
  medalFace: ["#FFD66B", "#FFA928", "#F08A12"],
  medalRing: "#FFE9A6",
  wing: ["#FFFFFF", "#FBD9C4", "#EFA985"],
  ribbon: ["#FFC27E", "#F49446", "#C9621F"],
  ribbonDark: "#A84A12",
};
const LOSE = {
  card: "linear-gradient(180deg,#D3DEEE 0%,#BACBE3 50%,#9CB1D0 100%)",
  rimTop: "rgba(255,255,255,.9)",
  title: "#62769C",
  titleShadow: "0 1px 0 rgba(255,255,255,.8)",
  sub: "#FFFFFF",
  slotRim: "linear-gradient(180deg,#F2F6FC,#D5E0F0)",
  slotIn: "linear-gradient(180deg,#6E84AB,#8FA3C6)",
  ticketMain: "#5D6A82",
  ticketSub: "#6E7688",
  dots: "transparent",
  medalRim: ["#EEF3FB", "#AFC1DE", "#7D93BA"],
  medalFace: ["#C9D7EE", "#A6B9D9", "#8EA3C8"],
  medalRing: "#E6EDF8",
  wing: ["#FFFFFF", "#DCE5F3", "#A9BBD8"],
  ribbon: ["#E9EFF8", "#B8C8E2", "#8499BF"],
  ribbonDark: "#6F84AA",
};

const CONFETTI = ["#FFD23F", "#FF5E5B", "#3BCEAC", "#845EC2", "#FF9F1C", "#2EC4F1", "#F15BB5"];

export function ResultPopup({ won: w, amount, label, period, results, autoClose, onToggleAuto, onClose }: Props) {
  const t = w ? WIN : LOSE;
  const g = w ? "rpw" : "rpl";

  const wing = (
    <g>
      <path d="M262 92 C232 40 196 14 158 12 C176 26 186 40 190 54 C168 46 148 50 136 62 C160 64 176 72 186 84 C162 84 146 94 140 110 C166 102 188 106 204 118 C186 122 176 134 174 148 C204 132 236 130 262 140 Z"
        fill={`url(#${g}wg)`} stroke={t.wing[2]} strokeWidth="1.5" />
      <path d="M258 100 C236 70 212 56 190 54 C206 66 212 78 214 90 C198 90 188 98 184 108 C204 106 222 112 236 124 Z" fill={t.wing[0]} opacity=".6" />
    </g>
  );

  const ribbonEnd = (
    <g>
      {/* hanging curled end */}
      <path d="M8 150 C30 118 70 108 112 118 L122 186 C92 176 64 182 50 204 C60 220 80 226 96 222 C72 240 36 236 22 214 C14 198 14 172 8 150 Z" fill={`url(#${g}rt)`} />
      <path d="M50 204 C64 182 92 176 122 186 L118 200 C96 194 72 196 50 204 Z" fill={t.ribbonDark} opacity=".5" />
      <path d="M8 150 C30 118 70 108 112 118 L113 126 C74 118 38 128 14 158 Z" fill="#fff" opacity=".35" />
    </g>
  );

  const stage: CSSProperties = { width: "min(71vw, 360px)", containerType: "inline-size" };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60" onClick={onClose}>
      <style>{`
        @keyframes rpPop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.04);opacity:1}100%{transform:scale(1)}}
        @keyframes rpFall{0%{transform:translate3d(0,-10vh,0) rotate(0)}100%{transform:translate3d(var(--dx),110vh,0) rotate(var(--rot))}}
      `}</style>

      {w && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {Array.from({ length: 46 }).map((_, i) => (
            <span key={i} className="absolute block"
              style={{
                left: `${(i * 37) % 100}%`, top: 0,
                width: i % 3 ? 8 : 12, height: i % 3 ? 14 : 8,
                background: CONFETTI[i % CONFETTI.length],
                ["--dx" as string]: `${((i * 53) % 60) - 30}px`,
                ["--rot" as string]: `${(i % 2 ? 1 : -1) * (360 + i * 20)}deg`,
                animation: `rpFall ${2.6 + (i % 7) * 0.35}s linear ${(i % 11) * 0.18}s infinite`,
              } as CSSProperties} />
          ))}
        </div>
      )}

      <div style={stage} onClick={(e) => e.stopPropagation()}>
        <div className="relative" style={{ height: u(860), animation: "rpPop .38s ease-out" }}>

          {/* ===== Card ===== */}
          <div className="absolute overflow-hidden"
            style={{
              left: 0, right: 0, top: u(180), height: u(600), borderRadius: u(48), background: t.card,
              boxShadow: `inset 0 ${u(3)} 0 ${t.rimTop}, inset 0 -${u(14)} ${u(30)} rgba(0,0,0,${w ? ".12" : ".06"}), 0 ${u(16)} ${u(40)} rgba(0,0,0,.35)`,
            }}>
            {w && <>
              <span className="absolute rounded-full" style={{ left: u(60), top: u(92), width: u(14), height: u(14), background: t.dots }} />
              <span className="absolute rounded-full" style={{ right: u(66), top: u(106), width: u(14), height: u(14), background: t.dots }} />
            </>}

            {/* title */}
            <div className="absolute inset-x-0 text-center font-bold" style={{ top: u(56), fontSize: u(36), color: t.title, textShadow: t.titleShadow, lineHeight: 1.2 }}>
              {w ? "Congratulations" : "Sorry"}
            </div>

            {/* lottery results (win only, like the reference) */}
            {w && (
              <div className="absolute inset-x-0 flex items-center justify-center" style={{ top: u(169), gap: u(10) }}>
                <span style={{ color: t.sub, fontSize: u(22), marginRight: u(2) }}>Lottery results</span>
                {results}
              </div>
            )}

            {/* slot */}
            <div className="absolute" style={{ left: u(30), right: u(30), top: u(252), height: u(48), borderRadius: 999, background: t.slotRim, padding: u(9) }}>
              <div className="w-full h-full" style={{ borderRadius: 999, background: t.slotIn, boxShadow: `inset 0 ${u(4)} ${u(6)} rgba(0,0,0,.35)` }} />
            </div>

            {/* ticket shadow */}
            <div className="absolute" style={{ left: u(50), right: u(50), top: u(430), height: u(26), borderRadius: "50%", background: "rgba(0,0,0,.22)", filter: `blur(${u(8)})` }} />

            {/* ticket (trapezoid, wider at the bottom) */}
            <div className="absolute" style={{ left: u(35), right: u(35), top: u(270), height: u(172) }}>
              <svg viewBox="0 0 442 172" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
                <defs>
                  <linearGradient id={`${g}tk`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#E9E9EC" /><stop offset=".12" stopColor="#FFFFFF" /><stop offset=".8" stopColor="#F7F7F8" /><stop offset="1" stopColor="#E2E3E7" />
                  </linearGradient>
                </defs>
                <path d="M37 0 L405 0 C404 40 414 110 442 162 C300 150 142 150 0 162 C28 110 38 40 37 0 Z" fill={`url(#${g}tk)`} />
                <path d="M0 162 C142 150 300 150 442 162 L442 172 C300 160 142 160 0 172 Z" fill="#C9CBD2" />
              </svg>
              <div className="relative h-full flex flex-col items-center text-center" style={{ paddingTop: w ? u(18) : u(26) }}>
                {w ? (
                  <>
                    <div className="font-bold" style={{ color: t.ticketMain, fontSize: u(22), lineHeight: 1.2 }}>Bonus</div>
                    <div className="font-bold" style={{ color: t.ticketMain, fontSize: u(38), lineHeight: 1.25 }}>Rs{amount}</div>
                  </>
                ) : (
                  <div className="font-bold" style={{ color: t.ticketMain, fontSize: u(44), lineHeight: 1.2, marginBottom: u(10) }}>Lose</div>
                )}
                <div style={{ color: t.ticketSub, fontSize: u(21), lineHeight: 1.35 }}>Period: {label}</div>
                <div style={{ color: t.ticketSub, fontSize: u(21), lineHeight: 1.35 }}>{period}</div>
              </div>
            </div>

            {/* auto close */}
            <button onClick={onToggleAuto} className="absolute flex items-center" style={{ left: u(32), top: u(505), gap: u(14), color: t.sub, fontSize: u(23) }}>
              <span className="flex items-center justify-center rounded-full"
                style={{ width: u(40), height: u(40), border: `${u(2.5)} solid ${t.sub}`, background: autoClose ? "rgba(255,255,255,.18)" : "transparent" }}>
                {autoClose && <Check style={{ width: u(24), height: u(24) }} strokeWidth={2.5} />}
              </span>
              3 seconds auto close
            </button>
          </div>

          {/* ===== Medal + wings + ribbon ===== */}
          <svg viewBox="0 0 560 240" className="absolute pointer-events-none" style={{ left: u(-24), width: u(560), top: 0, height: u(240) }}>
            <defs>
              <linearGradient id={`${g}wg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.wing[0]} /><stop offset=".6" stopColor={t.wing[1]} /><stop offset="1" stopColor={t.wing[2]} /></linearGradient>
              <linearGradient id={`${g}rb`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.ribbon[0]} /><stop offset=".6" stopColor={t.ribbon[1]} /><stop offset="1" stopColor={t.ribbon[2]} /></linearGradient>
              <linearGradient id={`${g}rt`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={t.ribbon[0]} /><stop offset=".5" stopColor={t.ribbon[1]} /><stop offset="1" stopColor={t.ribbon[2]} /></linearGradient>
              <linearGradient id={`${g}mr`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.medalRim[0]} /><stop offset=".5" stopColor={t.medalRim[1]} /><stop offset="1" stopColor={t.medalRim[2]} /></linearGradient>
              <radialGradient id={`${g}mf`} cx=".4" cy=".3" r=".85"><stop offset="0" stopColor={t.medalFace[0]} /><stop offset=".6" stopColor={t.medalFace[1]} /><stop offset="1" stopColor={t.medalFace[2]} /></radialGradient>
            </defs>

            {/* wings behind medal */}
            {wing}
            <g transform="translate(560 0) scale(-1 1)">{wing}</g>

            {/* ribbon band */}
            {ribbonEnd}
            <g transform="translate(560 0) scale(-1 1)">{ribbonEnd}</g>
            <path d="M84 128 C150 100 210 150 280 150 C350 150 410 100 476 128 L470 178 C410 152 350 196 280 196 C210 196 150 152 90 178 Z" fill={`url(#${g}rb)`} />
            <path d="M84 128 C150 100 210 150 280 150 C350 150 410 100 476 128 L475 136 C410 110 350 158 280 158 C210 158 150 110 85 136 Z" fill="#fff" opacity=".35" />

            {/* medal */}
            <circle cx="280" cy="94" r="90" fill={`url(#${g}mr)`} />
            <circle cx="280" cy="94" r="78" fill={`url(#${g}mf)`} />
            <circle cx="280" cy="94" r="66" fill="none" stroke={t.medalRing} strokeWidth="5" opacity=".9" />
            <circle cx="280" cy="94" r="60" fill={`url(#${g}mf)`} opacity=".6" />
            {/* rocket */}
            <g fill="#fff">
              <path d="M280 44 C300 60 306 86 301 112 L259 112 C254 86 260 60 280 44 Z" />
              <path d="M259 98 L246 122 L262 117 Z M301 98 L314 122 L298 117 Z" />
              <path d="M270 118 L290 118 L280 138 Z" opacity=".9" />
            </g>
            <circle cx="280" cy="82" r="12" fill={t.medalFace[2]} />
            <path d="M282 73 L274 84 L280 84 L277 92 L287 80 L281 80 Z" fill="#fff" />
            <ellipse cx="262" cy="40" rx="42" ry="14" fill="#fff" opacity=".28" />
          </svg>

          {/* ===== Close button ===== */}
          <button onClick={onClose} aria-label="Close" className="absolute flex items-center justify-center rounded-full"
            style={{ left: "50%", transform: "translateX(-50%)", top: u(802), width: u(58), height: u(58), border: `${u(3)} solid rgba(255,255,255,.9)` }}>
            <X className="text-white" style={{ width: u(34), height: u(34) }} strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
