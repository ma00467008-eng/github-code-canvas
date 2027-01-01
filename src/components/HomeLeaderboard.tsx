import { useEffect, useRef, useState } from "react";
import { Trophy } from "lucide-react";
import { PV_AVATARS } from "@/components/siteImages";
import { LOTTERY_GAMES, RECOMMENDED_GAMES, TOP_GAMES } from "@/lib/game-catalog";

// ------------------------------------------------------------------
// Home page: Today's Earnings Ranking (fixed top 5) + live Recent Winners
// Layout follows the 92Nova home page; colours follow this website.
// ------------------------------------------------------------------

const BLUE = "linear-gradient(180deg,#4183F8 0%,#434FEE 100%)";
const GOLD = "#E8920F";

/** 03229726528 -> 0322****528 */
const maskPhone = (p: string) => (p.length > 7 ? `${p.slice(0, 4)}****${p.slice(-3)}` : p);
/** AjnabiKadi804 -> Ajn**804 */
const maskName = (n: string) => (n.length > 6 ? `${n.slice(0, 3)}**${n.slice(-3)}` : `${n.slice(0, 1)}**`);
const rs = (n: number) => `Rs${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const av = (i: number) => PV_AVATARS[i % PV_AVATARS.length];

// Fixed leaderboard (does not change)
const TOP5 = [
  { id: "03365471425", amount: 71354305.3, avatar: 0 },
  { id: "03229726528", amount: 59976000.0, avatar: 1 },
  { id: "03228018038", amount: 29122185.01, avatar: 2 },
  { id: "AjnabiKadi804", amount: 5899600, avatar: 3 },
  { id: "MemberNNG6FFES", amount: 4998000, avatar: 4 },
];
const show = (id: string) => (/^\d+$/.test(id) ? maskPhone(id) : maskName(id));

// Random live winners
const GAME_POOL = [...LOTTERY_GAMES, ...RECOMMENDED_GAMES, ...TOP_GAMES].filter((g) => g.img);
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const PREFIXES = ["Mem", "Ali", "Pak", "Raj", "Khan", "Ajn", "Sha", "Usm", "Far", "Zai"];
type Winner = { key: number; game: string; img: string; name: string; avatar: number; amount: number };
let seq = 0;
function randomWinner(): Winner {
  const g = GAME_POOL[Math.floor(Math.random() * GAME_POOL.length)];
  const phoneStyle = Math.random() < 0.45;
  const tail = Array.from({ length: 3 }, () => (Math.random() < 0.5 ? LETTERS[Math.floor(Math.random() * LETTERS.length)] : String(Math.floor(Math.random() * 10)))).join("");
  const name = phoneStyle
    ? `03${Math.floor(Math.random() * 10)}${Math.floor(Math.random() * 10)}****${String(Math.floor(Math.random() * 1000)).padStart(3, "0")}`
    : `${PREFIXES[Math.floor(Math.random() * PREFIXES.length)]}**${tail}`;
  const r = Math.random();
  const base = r < 0.6 ? 500 + Math.random() * 15000 : r < 0.9 ? 15000 + Math.random() * 90000 : 100000 + Math.random() * 400000;
  return { key: ++seq, game: g?.title ?? "Win Go", img: g?.img ?? "", name, avatar: Math.floor(Math.random() * 20), amount: Math.round(base * 100) / 100 };
}

function Avatar({ i, size, ring }: { i: number; size: number; ring?: string }) {
  return (
    <span className="relative inline-block rounded-full shrink-0" style={{ width: size, height: size, padding: ring ? 3 : 0, background: ring }}>
      <img src={av(i)} alt="" className="w-full h-full rounded-full object-cover bg-[#EBF2FB]" draggable={false} />
    </span>
  );
}

function Shield({ n, fill }: { n: number; fill: string }) {
  return (
    <svg viewBox="0 0 60 64" className="w-12 h-12 drop-shadow-md">
      <path d="M6 6 H54 V36 C54 48 42 56 30 62 C18 56 6 48 6 36 Z" fill={fill} stroke="#fff" strokeOpacity=".7" strokeWidth="2.5" />
      <path d="M10 10 H50 V20 H10 Z" fill="#fff" opacity=".22" />
      <text x="30" y="40" textAnchor="middle" fontSize="22" fontWeight="900" fill="#fff" fontFamily="Arial">{String(n).padStart(2, "0")}</text>
    </svg>
  );
}

export default function HomeLeaderboard() {
  // ----- Recent winners: new one every 3–5 s -----
  const [winners, setWinners] = useState<Winner[]>(() => Array.from({ length: 5 }, randomWinner));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const tick = () => {
      setWinners((w) => [randomWinner(), ...w].slice(0, 5));
      timer.current = setTimeout(tick, 3000 + Math.random() * 2000);
    };
    timer.current = setTimeout(tick, 3000 + Math.random() * 2000);
    return () => clearTimeout(timer.current);
  }, []);

  const podium = [
    { p: TOP5[1]!, rank: 2, ring: "linear-gradient(180deg,#E6EBF3,#9AA6BB)", badge: "#8E9BB3", lift: false },
    { p: TOP5[0]!, rank: 1, ring: "linear-gradient(180deg,#FFE27A,#E8920F)", badge: "#F2A81D", lift: true },
    { p: TOP5[2]!, rank: 3, ring: "linear-gradient(180deg,#F8C49A,#C9733A)", badge: "#D0824A", lift: false },
  ];

  return (
    <>
      <style>{`@keyframes lbIn{from{opacity:0;transform:translateY(-14px) scale(.97)}to{opacity:1;transform:none}}`}</style>

      {/* ============ Today's Earnings Ranking ============ */}
      <section className="rounded-2xl p-3 border space-y-3" style={{ background: "linear-gradient(180deg,#DCE8FD 0%,#EBF2FB 60%)", borderColor: "#C5D7FB" }}>
        <div className="flex items-center gap-1.5">
          <Trophy className="w-5 h-5 text-[#436DF4]" />
          <h3 className="text-sm font-black text-[#04060A]">Today's Earnings Ranking</h3>
        </div>

        {/* podium */}
        <div className="grid grid-cols-3 gap-1.5 items-end">
          {podium.map(({ p, rank, ring, badge, lift }) => (
            <div key={rank} className="flex flex-col items-center min-w-0">
              <div className={`flex flex-col items-center ${lift ? "" : "mt-6"}`}>
                <Avatar i={p.avatar} size={lift ? 76 : 66} ring={ring} />
                {/* pointer under avatar */}
                <svg viewBox="0 0 40 16" className="w-10 h-4 -mt-0.5"><path d="M0 0 H40 L20 16 Z" fill="#436DF4" opacity=".35" /></svg>
              </div>
              <div className="w-full text-center mt-0.5 px-0.5">
                <div className="text-[12px] font-bold text-[#04060A] truncate">{show(p.id)}</div>
                <div className="text-[12px] font-black truncate" style={{ color: GOLD }}>{rs(p.amount)}</div>
              </div>
              {/* pedestal */}
              <div className={`w-full mt-1.5 rounded-t-md flex items-start justify-center pt-2 ${lift ? "h-[84px]" : "h-[62px]"}`}
                style={{ background: BLUE, boxShadow: "inset 0 2px 0 rgba(255,255,255,.35), 0 4px 10px rgba(67,79,238,.25)" }}>
                <Shield n={rank} fill={badge} />
              </div>
            </div>
          ))}
        </div>

        {/* ranks 4 & 5 */}
        <div className="space-y-2">
          {TOP5.slice(3).map((p, i) => (
            <div key={p.id} className="flex items-center gap-2.5 rounded-xl border bg-white overflow-hidden pr-3" style={{ borderColor: "#C5D7FB" }}>
              <span className="h-12 w-11 flex items-center justify-center text-white text-lg font-black" style={{ background: BLUE }}>
                {String(i + 4).padStart(2, "0")}
              </span>
              <Avatar i={p.avatar} size={36} />
              <span className="flex-1 min-w-0 truncate text-[13px] font-bold text-[#04060A]">{show(p.id)}</span>
              <span className="text-[13px] font-black" style={{ color: GOLD }}>Rs{p.amount.toLocaleString("en-US")}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ============ Recent Winners List ============ */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 px-0.5">
          <Trophy className="w-5 h-5 text-[#436DF4]" />
          <h3 className="text-sm font-black text-[#04060A]">Recent Winners List</h3>
          <span className="ml-auto flex items-center gap-1 text-[10px] font-bold text-[#17B15E]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#17B15E] animate-pulse" /> LIVE
          </span>
        </div>
        <div className="rounded-2xl border p-2.5 space-y-2" style={{ background: "#EBF2FB", borderColor: "#C5D7FB" }}>
          <div className="grid grid-cols-[52px_1fr_auto] gap-2 px-2 text-[11px] font-semibold text-[#70798B]">
            <span>Game</span><span className="text-center">Member</span><span className="text-right">Winning amount</span>
          </div>
          {winners.map((w, idx) => (
            <div key={w.key} className="grid grid-cols-[52px_1fr_auto] gap-2 items-center rounded-xl border bg-white px-2 py-1.5"
              style={{ borderColor: "#C5D7FB", animation: idx === 0 ? "lbIn .45s ease-out" : undefined }}>
              <img src={w.img} alt={w.game} className="w-11 h-11 rounded-lg object-cover bg-[#DCE8FD]" draggable={false} />
              <span className="flex items-center justify-center gap-1.5 min-w-0">
                <Avatar i={w.avatar} size={28} />
                <span className="truncate text-[12px] font-bold text-[#04060A]">{w.name}</span>
              </span>
              <span className="flex items-center gap-1 text-[12px] font-black" style={{ color: GOLD }}>
                <span className="w-4 h-4 rounded-full" style={{ background: "radial-gradient(circle at 35% 30%,#FFE98A,#F2A81D 60%,#C77B0A)" }} />
                {rs(w.amount)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
