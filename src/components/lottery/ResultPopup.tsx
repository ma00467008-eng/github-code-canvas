import type { ReactNode } from "react";
import { X, Check } from "lucide-react";

/** Small coloured chip used inside the "Lottery results" row. */
export function ResultChip({ bg, round, children }: { bg: string; round?: boolean; children: ReactNode }) {
  return (
    <span
      className={
        round
          ? "w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-bold text-white shadow ring-2 ring-white/60 shrink-0"
          : "px-2.5 py-1 rounded-md text-[12px] font-bold text-white shadow whitespace-nowrap"
      }
      style={{ background: bg }}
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

/** Shared Win / Loss popup for WinGo & TRX WinGo (medal + wings + ticket). */
export function ResultPopup({ won: w, amount, label, period, results, autoClose, onToggleAuto, onClose }: Props) {
  const t = w
    ? {
        card: "linear-gradient(180deg,#FF9A5A 0%,#FF6A3D 45%,#EE3B2B 100%)", rim: "#FFC08A", slot: "linear-gradient(180deg,#9E2416,#D2452D)", title: "#FFFFFF", sub: "#FFF4EC",
        m1: "#FFE27A", m2: "#FFB12E", m3: "#E57A10", in1: "#FFC94D", in2: "#436DF4",
        wg1: "#FFFFFF", wg2: "#F6C7A6", wg3: "#E89A6E", r1: "#FFB774", r2: "#F28A3E", r3: "#C9581F", ticketTxt: "#EE3B2B",
      }
    : {
        card: "linear-gradient(180deg,#E9F0FB 0%,#C3D3EC 50%,#9CB2D6 100%)", rim: "#FFFFFF", slot: "linear-gradient(180deg,#5D7299,#8A9FC4)", title: "#61759E", sub: "#5E6F93",
        m1: "#F2F6FD", m2: "#B9C9E4", m3: "#7C91B8", in1: "#C9D7EE", in2: "#8DA2C7",
        wg1: "#FFFFFF", wg2: "#D3DEF0", wg3: "#9FB2D3", r1: "#DCE6F6", r2: "#A9BCDD", r3: "#7487AE", ticketTxt: "#8590A6",
      };
  const g = w ? "rpW" : "rpL";
  const wing = (
    <>
      <path d="M120 58 C96 18 66 8 44 22 C60 26 70 34 74 44 C56 40 42 48 38 60 C58 56 70 60 78 70 C62 70 52 80 52 92 C72 82 92 86 108 98 Z" fill={`url(#${g}wg)`} stroke={t.wg3} strokeWidth="1.2" />
      <path d="M118 62 C100 40 84 34 70 38 C84 44 92 52 96 62 C84 62 76 68 74 76 C88 74 100 78 108 88 Z" fill={t.wg1} opacity=".75" />
    </>
  );

  return (
    <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/65 px-5" onClick={onClose}>
      <div className="relative flex flex-col w-[min(290px,82vw)] animate-[wgpop_.35s_ease-out]" onClick={(e) => e.stopPropagation()}>
        <svg viewBox="0 0 300 150" className="relative block w-[118%] -mx-[9%] max-w-none pointer-events-none z-10" style={{ filter: "drop-shadow(0 6px 8px rgba(0,0,0,.25))" }}>
          <defs>
            <linearGradient id={`${g}wg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.wg1} /><stop offset=".6" stopColor={t.wg2} /><stop offset="1" stopColor={t.wg3} /></linearGradient>
            <linearGradient id={`${g}rb`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.r1} /><stop offset="1" stopColor={t.r2} /></linearGradient>
            <linearGradient id={`${g}rt`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.r2} /><stop offset="1" stopColor={t.r3} /></linearGradient>
            <radialGradient id={`${g}m`} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor={t.m1} /><stop offset=".55" stopColor={t.m2} /><stop offset="1" stopColor={t.m3} /></radialGradient>
            <linearGradient id={`${g}mr`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.m3} /><stop offset="1" stopColor={t.m1} /></linearGradient>
            <radialGradient id={`${g}in`} cx=".5" cy=".35" r=".7"><stop offset="0" stopColor={t.in1} /><stop offset="1" stopColor={t.in2} /></radialGradient>
            <linearGradient id={`${g}gl`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          </defs>
          {wing}
          <g transform="translate(300 0) scale(-1 1)">{wing}</g>
          <path d="M6 110 C34 92 66 98 98 106 L98 138 C68 130 40 126 18 142 C26 128 18 118 6 110 Z" fill={`url(#${g}rt)`} />
          <path d="M294 110 C266 92 234 98 202 106 L202 138 C232 130 260 126 282 142 C274 128 282 118 294 110 Z" fill={`url(#${g}rt)`} />
          <path d="M34 100 C88 80 118 110 150 110 C182 110 212 80 266 100 L268 124 C214 104 184 134 150 134 C116 134 86 104 32 124 Z" fill={`url(#${g}rb)`} />
          <path d="M34 100 C88 80 118 110 150 110 C182 110 212 80 266 100 L266 104 C212 86 182 115 150 115 C118 115 88 86 34 104 Z" fill="#fff" opacity=".35" />
          <circle cx="150" cy="70" r="55" fill={`url(#${g}mr)`} />
          <circle cx="150" cy="70" r="50" fill={`url(#${g}m)`} />
          <circle cx="150" cy="70" r="39" fill={t.m3} opacity=".55" />
          <circle cx="150" cy="71" r="37" fill={`url(#${g}in)`} />
          <circle cx="150" cy="70" r="37" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.5" />
          <g>
            <path d="M150 38 C164 50 168 66 165 84 L135 84 C132 66 136 50 150 38 Z" fill="#fff" />
            <path d="M135 74 L124 90 L137 87 Z M165 74 L176 90 L163 87 Z" fill="#fff" />
            <path d="M142 88 L158 88 L150 102 Z" fill="#fff" opacity=".9" />
            <circle cx="150" cy="62" r="8" fill={t.in2} />
            <path d="M151.5 56 L145.5 63.5 L150 63.5 L148 69 L155 61 L150.5 61 Z" fill="#fff" />
          </g>
          <ellipse cx="140" cy="38" rx="30" ry="12" fill={`url(#${g}gl)`} />
        </svg>

        <div className="relative rounded-[26px] pb-5 px-4 text-center flex flex-col gap-3.5 overflow-hidden"
          style={{ marginTop: "-26%", paddingTop: "22%", background: t.card, border: `3px solid ${t.rim}`, boxShadow: `0 20px 40px rgba(0,0,0,.45), inset 0 2px 0 rgba(255,255,255,.6), inset 0 -10px 30px rgba(0,0,0,${w ? ".15" : ".08"})` }}>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3" style={{ background: "radial-gradient(ellipse at 50% 0%,rgba(255,255,255,.45),transparent 70%)" }} />
          <div className="relative text-[26px] font-black tracking-tight" style={{ color: t.title, textShadow: w ? "0 2px 0 rgba(160,40,10,.45), 0 4px 10px rgba(0,0,0,.2)" : "0 1px 0 #fff, 0 3px 8px rgba(70,90,130,.25)" }}>{w ? "Congratulations" : "Sorry"}</div>

          <div className="relative flex items-center justify-center gap-1.5 flex-wrap">
            <span className="text-[12px] leading-tight text-left font-medium" style={{ color: t.sub }}>Lottery<br />results</span>
            {results}
          </div>

          <div className="relative">
            <div className="h-5 rounded-full" style={{ background: t.slot, boxShadow: `0 0 0 4px ${t.rim}, inset 0 4px 6px rgba(0,0,0,.45)` }} />
            <div className="relative -mt-3.5 mx-4" style={{ filter: "drop-shadow(0 6px 6px rgba(0,0,0,.25))" }}>
              <div className="pt-4 pb-4 px-3"
                style={{ background: "linear-gradient(180deg,#F6F6F6 0%,#FFFFFF 22%,#FFFFFF 78%,#F6F6F6 92%,#F6F6F6 100%)", clipPath: "polygon(0 0,100% 0,100% 100%,97% 97%,50% 94%,3% 97%,0 100%)", borderRadius: "0 0 6px 6px" }}>
                {w ? (
                  <>
                    <div className="text-[14px] font-bold leading-none" style={{ color: t.ticketTxt }}>Bonus</div>
                    <div className="text-[24px] font-black leading-tight my-0.5" style={{ color: t.ticketTxt }}>Rs{amount}</div>
                    <div className="text-[12px] text-gray-400 leading-tight">Period: {label}</div>
                    <div className="text-[12px] text-gray-400 leading-tight break-all">{period}</div>
                  </>
                ) : (
                  <>
                    <div className="text-[26px] font-black leading-tight" style={{ color: t.ticketTxt }}>Lose</div>
                    <div className="text-[12px] leading-tight" style={{ color: t.sub }}>Period {label}</div>
                    <div className="text-[12px] leading-tight break-all" style={{ color: t.sub }}>{period}</div>
                  </>
                )}
              </div>
            </div>
          </div>

          <button onClick={onToggleAuto} className="relative flex items-center gap-2 text-[13px] font-medium" style={{ color: w ? "#fff" : t.sub }}>
            <span className="w-5 h-5 rounded-full border-2 flex items-center justify-center" style={{ borderColor: w ? "#fff" : t.sub, background: autoClose ? (w ? "rgba(255,255,255,.2)" : "rgba(255,255,255,.5)") : "transparent" }}>{autoClose && <Check className="w-3.5 h-3.5" strokeWidth={3} />}</span>
            3 seconds auto close
          </button>
        </div>
      </div>

      <button onClick={onClose} className="mt-5 w-10 h-10 rounded-full border-2 border-white flex items-center justify-center" aria-label="Close">
        <X className="w-5 h-5 text-white" />
      </button>
    </div>
  );
}
