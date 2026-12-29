import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LIBRARY } from "@/lib/library";
import { AREA_LABELS, PATTERNS, PHASES } from "@/lib/labels";
import { moveFrames } from "@/lib/art";
import { MOVE_ZH, TWO_STEP } from "@/lib/movesZh";
import { SOURCES, doseRangeText, doseText } from "@/lib/doses";

// Internal move list: every move in the library with all its tags, in Chinese or English.

const AREAS = ["neck", "shoulders", "upper_back", "lower_back", "hips", "glutes", "legs", "knees", "full_body"];

const ZH = {
  phase: { release: "放松", stretch: "拉长", activate: "激活", integrate: "整合" },
  area: {
    neck: "颈部", shoulders: "肩膀", upper_back: "上背", lower_back: "下背", hips: "髋部",
    glutes: "臀部", legs: "腿后侧", knees: "膝盖", full_body: "全身",
  },
  pattern: { head_forward: "头前伸", shoulders_round: "圆肩", hips_tight: "髋前侧紧" },
  direction: { knee_valgus: "膝内扣", knee_varus: "膝外翻", pelvis_anterior: "骨盆前倾", pelvis_posterior: "骨盆后倾" },
  equipment: { foam_roller: "泡沫轴", band: "弹力带", mini_band: "迷你弹力圈", chair: "椅子", step: "台阶", stick: "木棍" },
  avoid: { kneeling: "需要跪姿" },
  position: { Seated: "坐姿", Standing: "站姿", "Lying on back": "仰卧", "Lying face down": "俯卧", "Lying on side": "侧卧", "Hands and knees": "四点跪", Kneeling: "跪姿", "Half kneeling": "半跪", "Plank on forearms": "前臂平板", "Seated on floor": "坐在地上" },
  muscle: {
    upper_trap: "上斜方肌", pecs: "胸肌", t_spine: "胸椎", hip_flexors: "髋屈肌", glute_max: "臀大肌", hamstrings: "腘绳肌",
    tfl_quads: "阔筋膜张肌/股四头肌", calves: "小腿", lats: "背阔肌", suboccipitals: "枕下肌", adductors: "内收肌",
    quads: "股四头肌", low_back: "下背", spine: "脊柱", tfl: "阔筋膜张肌", back_of_shoulder: "肩后侧", levator: "肩胛提肌",
    abs: "腹肌", piriformis: "梨状肌", deep_neck_flexors: "颈深屈肌", mid_low_trap: "中下斜方肌", lower_trap: "下斜方肌",
    core: "核心", glute_med: "臀中肌", shin: "胫骨前肌", mid_trap: "中斜方肌", serratus: "前锯肌", rotator_cuff: "肩袖",
    scap_depressors: "肩胛下沉肌群", low_back_extensors: "下背伸肌", inner_hamstrings: "内侧腘绳肌",
    core_pattern: "核心模式", squat: "深蹲", rotation: "旋转", posture: "姿态", lunge: "弓步", breath: "呼吸",
    balance: "平衡", step_up: "上台阶", single_leg_squat: "单腿蹲", hinge: "髋铰链", push: "推", side_step: "侧步",
    hamstrings_strength: "腘绳肌力量", calves_strength: "小腿力量",
  },
};

const T = {
  zh: {
    eyebrow: "Admin · 动作库", title: "全部动作", moves: "个动作", withArt: "已有插画", missing: "缺插画", two: "两步图",
    search: "搜索…", all: "全部", group: "分组", byPhase: "按四步", byArea: "按部位", art: "插画", has: "有图", miss: "缺图",
    showing: (n) => `显示 ${n} 个`, noArt: "暂无插画", single: "单图", twoStep: "两步图", level: "难度",
    easier: "简化版", areas: "部位", target: "主练", dose: "次数组数", source: "来源", patterns: "改善", directions: "有方向（需体态检测）", equipment: "器械",
    avoid: "限制", intensity: "高强度", pos: "姿势", time: "时长", home: "← 首页", none: "无", phaseL: "阶段",
  },
  en: {
    eyebrow: "Admin · Move library", title: "All moves", moves: "moves", withArt: "with illustration", missing: "missing", two: "two-step",
    search: "Search…", all: "All", group: "Group", byPhase: "By phase", byArea: "By area", art: "Art", has: "Has art", miss: "Missing",
    showing: (n) => `Showing ${n}`, noArt: "No illustration", single: "single", twoStep: "two-step", level: "Level",
    easier: "Easier", areas: "Areas", target: "Target", dose: "Dose", source: "Source", patterns: "Helps", directions: "Directional (needs check)", equipment: "Equipment",
    avoid: "Avoid if", intensity: "Demanding", pos: "Position", time: "Time", home: "← Home", none: "none", phaseL: "Phase",
  },
};

function LangSwitch({ lang, setLang }) {
  return (
    <div className="relative inline-grid grid-cols-2 rounded-full border border-k-line bg-white p-1 text-[13px]">
      <span
        className="absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-full bg-k-ink transition-transform duration-300"
        style={{ transform: lang === "zh" ? "translateX(4px)" : "translateX(calc(100% + 4px))", left: 0 }}
        aria-hidden="true"
      />
      {[["zh", "中文"], ["en", "English"]].map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => setLang(id)}
          aria-pressed={lang === id}
          className={`relative z-10 px-4 py-1.5 transition-colors ${lang === id ? "text-white" : "text-k-soft"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default function Admin() {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem("k-admin-lang") || "zh"; } catch { return "zh"; }
  });
  const [q, setQ] = useState("");
  const [phase, setPhase] = useState("all");
  const [area, setArea] = useState("all");
  const [art, setArt] = useState("all");
  const [groupBy, setGroupBy] = useState("phase");
  const t = T[lang];
  const zh = lang === "zh";

  useEffect(() => {
    try { localStorage.setItem("k-admin-lang", lang); } catch { /* ignore */ }
  }, [lang]);

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const rows = useMemo(
    () => LIBRARY.map((m) => ({ m, z: MOVE_ZH[m.id] || [], img: moveFrames({ moveId: m.id }), two: TWO_STEP.has(m.id) })),
    []
  );
  const withArt = rows.filter((r) => r.img.length).length;

  const L = (kind, key, en) => (zh ? ZH[kind][key] || key : en || key);
  const phaseName = (id) => L("phase", id, PHASES.find((p) => p.id === id)?.label);
  const areaName = (id) => L("area", id, AREA_LABELS[id]);

  const shown = rows.filter(({ m, z, img }) => {
    if (phase !== "all" && m.phase !== phase) return false;
    if (area !== "all" && !m.areas.includes(area)) return false;
    if (art === "has" && !img.length) return false;
    if (art === "missing" && img.length) return false;
    const s = q.trim().toLowerCase();
    return !s || [m.id, m.name, m.cue, z[0], z[1]].some((x) => x && x.toLowerCase().includes(s));
  });

  // Each move shows once: under the area picked in the filter, else under its main (first) area.
  const homeArea = (m) => (area !== "all" && m.areas.includes(area) ? area : m.areas[0]);

  const groups =
    groupBy === "phase"
      ? PHASES.map((p) => ({ id: p.id, label: phaseName(p.id), items: shown.filter((r) => r.m.phase === p.id) }))
      : AREAS.map((a) => ({ id: a, label: areaName(a), items: shown.filter((r) => homeArea(r.m) === a) }));

  const pill = (on) =>
    `rounded-full border px-3 py-1.5 text-[13px] transition ${on ? "border-k-ink bg-k-ink text-white" : "border-k-line bg-white text-k-soft hover:text-k-ink"}`;
  const Row = ({ label, children }) => (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-14 shrink-0 font-kmono text-[10.5px] uppercase tracking-[0.18em] text-k-mute">{label}</span>
      {children}
    </div>
  );
  const Tag = ({ tone = "sage", children }) => {
    const bg = { sage: "bg-[#EEF1EC]", sand: "bg-[#F3EFE8]", coral: "bg-[#FBEAE4]", aqua: "bg-[#E4F2F0]" }[tone];
    return <span className={`rounded-full px-2.5 py-1 ${bg} text-k-soft`}>{children}</span>;
  };
  const TagLine = ({ label, children }) => (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-k-mute">{label}</span>
      {children}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FBFAF7] text-k-ink">
      <div className="mx-auto max-w-[1120px] px-5 py-8 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-kmono text-[11px] uppercase tracking-[0.24em] text-k-mute">{t.eyebrow}</p>
            <h1 className="mt-2 font-kserif text-[34px] leading-tight">{t.title}</h1>
            <p className="mt-1 text-[14px] text-k-soft">
              {LIBRARY.length} {t.moves} · {withArt} {t.withArt} · {LIBRARY.length - withArt} {t.missing} · {TWO_STEP.size} {t.two}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <LangSwitch lang={lang} setLang={setLang} />
            <Link to="/" className="text-[13px] text-k-mute hover:text-k-ink">{t.home}</Link>
          </div>
        </div>

        <div className="mt-6 space-y-2.5">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.search}
            className="w-full rounded-full border border-k-line bg-white px-4 py-2 text-[14px] outline-none focus:border-k-ink sm:w-72"
          />
          <Row label={t.group}>
            <button type="button" className={pill(groupBy === "phase")} onClick={() => setGroupBy("phase")}>{t.byPhase}</button>
            <button type="button" className={pill(groupBy === "area")} onClick={() => setGroupBy("area")}>{t.byArea}</button>
          </Row>
          <Row label={t.phaseL}>
            <button type="button" className={pill(phase === "all")} onClick={() => setPhase("all")}>{t.all}</button>
            {PHASES.map((p) => (
              <button key={p.id} type="button" className={pill(phase === p.id)} onClick={() => setPhase(p.id)}>{phaseName(p.id)}</button>
            ))}
          </Row>
          <Row label={t.areas}>
            <button type="button" className={pill(area === "all")} onClick={() => setArea("all")}>{t.all}</button>
            {AREAS.map((a) => (
              <button key={a} type="button" className={pill(area === a)} onClick={() => setArea(a)}>{areaName(a)}</button>
            ))}
          </Row>
          <Row label={t.art}>
            <button type="button" className={pill(art === "all")} onClick={() => setArt("all")}>{t.all}</button>
            <button type="button" className={pill(art === "has")} onClick={() => setArt("has")}>{t.has}</button>
            <button type="button" className={pill(art === "missing")} onClick={() => setArt("missing")}>{t.miss}</button>
          </Row>
        </div>

        <p className="mt-5 text-[13px] text-k-mute">{t.showing(shown.length)}</p>

        {groups.filter((g) => g.items.length).map((g) => (
          <section key={g.id} className="mt-8">
            <h2 className="flex items-baseline gap-3 border-b border-k-line pb-2 font-kserif text-[26px]">
              {g.label}
              <span className="font-ksans text-[13px] text-k-mute">{g.items.length}</span>
            </h2>
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {g.items.map(({ m, z, img, two }) => (
                <li key={m.id} className="overflow-hidden rounded-[14px] border border-k-line bg-white">
                  <div className="relative grid aspect-[2/1] place-items-center overflow-hidden border-b border-k-line bg-[#FCF6ED]">
                    {img.length > 1 ? (
                      <div className="absolute inset-0 grid grid-cols-2 gap-px bg-k-line">
                        {img.map((f, n) => (
                          <div key={f} className="relative bg-[#FCF6ED]">
                            <img src={f} alt={n === 0 ? m.name : ""} className="absolute inset-0 h-full w-full object-contain" loading="lazy" />
                            <span className="absolute left-2 top-2 font-kmono text-[10px] uppercase tracking-[0.18em] text-k-mute">
                              {n === 0 ? (zh ? "起始" : "start") : (zh ? "结束" : "end")}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : img.length ? (
                      <img src={img[0]} alt={m.name} className="absolute inset-0 h-full w-full object-contain" loading="lazy" />
                    ) : (
                      <span className="font-kmono text-[11px] uppercase tracking-[0.2em] text-k-mute">
                        {t.noArt} · {two ? t.twoStep : t.single}
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="font-kmono text-[10.5px] uppercase tracking-[0.18em] text-k-mute">
                      {phaseName(m.phase)} · {t.level} {m.level} · {two ? t.twoStep : t.single}
                    </p>
                    <h3 className="mt-1.5 text-[19px] leading-snug">{zh ? z[0] || m.name : m.name}</h3>
                    <p className="mt-0.5 font-kmono text-[11px] text-k-mute">{m.id}</p>
                    <p className="mt-3 text-[14px] leading-relaxed">{zh ? z[1] || m.cue : m.cue}</p>

                    <div className="mt-3 space-y-1.5 text-[12px]">
                      <TagLine label={t.areas}>
                        {m.areas.map((a) => <Tag key={a}>{areaName(a)}</Tag>)}
                      </TagLine>
                      <TagLine label={t.target}>
                        <Tag tone="aqua">{L("muscle", m.muscle, m.muscle.replace(/_/g, " "))}</Tag>
                      </TagLine>
                      {m.patterns.length > 0 && (
                        <TagLine label={t.patterns}>
                          {m.patterns.map((p) => <Tag key={p} tone="aqua">{L("pattern", p, PATTERNS[p])}</Tag>)}
                        </TagLine>
                      )}
                      <TagLine label={t.pos}>
                        <Tag tone="sand">{L("position", m.position, m.position)}</Tag>
                        {m.intensity === 2 && <Tag tone="coral">{t.intensity}</Tag>}
                      </TagLine>
                      <TagLine label={t.dose}>
                        <Tag tone="aqua">{doseText(m, zh)}</Tag>
                        <Tag tone="aqua">{doseRangeText(m, zh)}</Tag>
                      </TagLine>
                      <TagLine label={t.source}>
                        {m.dose.src.map((k) => (
                          <a key={k} href={SOURCES[k].url} target="_blank" rel="noreferrer" className="text-k-soft underline underline-offset-2 hover:text-k-ink">
                            {SOURCES[k].label}
                          </a>
                        ))}
                      </TagLine>
                      {m.equipment?.length > 0 && (
                        <TagLine label={t.equipment}>
                          {m.equipment.map((e) => <Tag key={e} tone="sand">{L("equipment", e, e.replace("_", " "))}</Tag>)}
                        </TagLine>
                      )}
                      {m.avoid?.length > 0 && (
                        <TagLine label={t.avoid}>
                          {m.avoid.map((a) => <Tag key={a} tone="coral">{L("avoid", a, a)}</Tag>)}
                        </TagLine>
                      )}
                      {m.directions?.length > 0 && (
                        <TagLine label={t.directions}>
                          {m.directions.map((d) => <Tag key={d} tone="coral">{L("direction", d, d.replace("_", " "))}</Tag>)}
                        </TagLine>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
