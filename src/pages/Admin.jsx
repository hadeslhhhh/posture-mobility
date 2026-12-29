import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LIBRARY } from "@/lib/library";
import { AREA_LABELS, PHASES } from "@/lib/labels";
import { moveArt } from "@/lib/art";
import { MOVE_ZH, TWO_STEP } from "@/lib/movesZh";

const PHASE_ZH = { release: "放松", stretch: "拉长", activate: "激活", integrate: "整合" };
const AREA_ZH = {
  neck: "颈部", shoulders: "肩膀", upper_back: "上背", lower_back: "下背", hips: "髋部",
  glutes: "臀部", legs: "腿后侧", knees: "膝盖", full_body: "全身",
};
const EQUIP_ZH = { foam_roller: "泡沫轴", band: "弹力带", mini_band: "迷你弹力圈", chair: "椅子", step: "台阶", stick: "木棍", ball: "按摩球", pillow: "枕头", wall: "墙", towel: "毛巾" };

// Internal move list: every move in the library, English and Chinese, with its illustration status.
export default function Admin() {
  const [q, setQ] = useState("");
  const [phase, setPhase] = useState("all");
  const [art, setArt] = useState("all");

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const rows = useMemo(
    () =>
      LIBRARY.map((m) => {
        const zh = MOVE_ZH[m.id] || [];
        return { m, zh, img: moveArt({ moveId: m.id }), two: TWO_STEP.has(m.id) };
      }),
    []
  );
  const withArt = rows.filter((r) => r.img).length;

  const shown = rows.filter(({ m, zh, img }) => {
    if (phase !== "all" && m.phase !== phase) return false;
    if (art === "has" && !img) return false;
    if (art === "missing" && img) return false;
    if (!q.trim()) return true;
    const s = q.trim().toLowerCase();
    return [m.id, m.name, m.cue, zh[0], zh[1]].some((t) => t && t.toLowerCase().includes(s));
  });

  const pill = (on) =>
    `rounded-full border px-3 py-1.5 text-[13px] transition ${on ? "border-k-ink bg-k-ink text-white" : "border-k-line bg-white text-k-soft hover:text-k-ink"}`;

  return (
    <div className="min-h-screen bg-[#FBFAF7] text-k-ink">
      <div className="mx-auto max-w-[1120px] px-5 py-8 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="font-kmono text-[11px] uppercase tracking-[0.24em] text-k-mute">Admin · 动作库</p>
            <h1 className="mt-2 font-kserif text-[34px] leading-tight">All moves 全部动作</h1>
            <p className="mt-1 text-[14px] text-k-soft">
              {LIBRARY.length} moves · {withArt} with illustration 已有插画 · {LIBRARY.length - withArt} missing 缺插画 · {TWO_STEP.size} two-step 两步图
            </p>
          </div>
          <Link to="/" className="text-[13px] text-k-mute hover:text-k-ink">← Home</Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search 搜索…"
            className="mr-2 w-full rounded-full border border-k-line bg-white px-4 py-2 text-[14px] outline-none focus:border-k-ink sm:w-64"
          />
          <button type="button" className={pill(phase === "all")} onClick={() => setPhase("all")}>All 全部</button>
          {PHASES.map((p) => (
            <button key={p.id} type="button" className={pill(phase === p.id)} onClick={() => setPhase(p.id)}>
              {p.label} {PHASE_ZH[p.id]}
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-k-line" />
          <button type="button" className={pill(art === "all")} onClick={() => setArt("all")}>Any 全部</button>
          <button type="button" className={pill(art === "has")} onClick={() => setArt("has")}>Has art 有图</button>
          <button type="button" className={pill(art === "missing")} onClick={() => setArt("missing")}>Missing 缺图</button>
        </div>

        <p className="mt-4 text-[13px] text-k-mute">Showing {shown.length} 显示 {shown.length} 个</p>

        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {shown.map(({ m, zh, img, two }) => (
            <li key={m.id} className="overflow-hidden rounded-[14px] border border-k-line bg-white">
              <div className="grid aspect-[2/1] place-items-center border-b border-k-line bg-[#FBFAF7]">
                {img ? (
                  <img src={img} alt={m.name} className="h-full w-full object-contain" loading="lazy" />
                ) : (
                  <span className="font-kmono text-[11px] uppercase tracking-[0.2em] text-k-mute">
                    No illustration 暂无插画 · {two ? "two-step 两步图" : "single 单图"}
                  </span>
                )}
              </div>
              <div className="p-4">
                <p className="font-kmono text-[10.5px] uppercase tracking-[0.18em] text-k-mute">
                  {m.phase} {PHASE_ZH[m.phase]} · level {m.level} · {two ? "two-step 两步" : "single 单图"}
                </p>
                <h2 className="mt-1.5 text-[18px] leading-snug">{m.name}</h2>
                <p className="text-[17px] leading-snug text-k-soft">{zh[0]}</p>
                <p className="mt-1 font-kmono text-[11px] text-k-mute">{m.id}</p>

                <p className="mt-3 text-[14px] leading-relaxed">{m.cue}</p>
                {zh[1] && <p className="mt-1 text-[14px] leading-relaxed text-k-soft">{zh[1]}</p>}

                {m.easier && (
                  <p className="mt-3 text-[13px] text-k-soft">
                    Easier 简化版: {m.easier.name}{zh[2] ? ` · ${zh[2]}` : ""}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-1.5 text-[12px]">
                  {m.areas.map((a) => (
                    <span key={a} className="rounded-full bg-[#EEF1EC] px-2.5 py-1 text-k-soft">
                      {AREA_LABELS[a] || a} {AREA_ZH[a] || ""}
                    </span>
                  ))}
                  <span className="rounded-full bg-[#F3EFE8] px-2.5 py-1 text-k-soft">{m.position} · {m.seconds}s</span>
                  {(m.equipment || []).map((e) => (
                    <span key={e} className="rounded-full bg-[#F3EFE8] px-2.5 py-1 text-k-soft">{e} {EQUIP_ZH[e] || ""}</span>
                  ))}
                  {m.directions && (
                    <span className="rounded-full bg-[#FBEAE4] px-2.5 py-1 text-k-soft">Directional 有方向: {m.directions.join(", ")}</span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
