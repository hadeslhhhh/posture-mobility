import { useState } from "react";
import AppLayout from "@/components/k/AppLayout";
import useStart from "@/components/k/useStart";
import { Button, Chip, Eyebrow, H1, Photo, Tag } from "@/components/k/ui";
import { GROUPS, LENGTHS, PRESETS, groupLabel } from "@/lib/presets";
import { presetArt } from "@/lib/art";
import { AREA_COLOR, areaColor } from "@/lib/colors";

export default function Workouts() {
  const { start, modal } = useStart();
  const [group, setGroup] = useState("all");
  const [len, setLen] = useState("any");
  const ok = LENGTHS.find((l) => l.id === len).ok;
  const list = PRESETS.filter((p) => (group === "all" || p.group === group) && ok(p.minutes));

  return (
    <AppLayout title="Workouts">
      <div className="mx-auto max-w-[1040px] px-5 py-10 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] bg-k-coral px-6 py-5 text-white">
          <p className="text-[15px] text-white">Not sure what to pick? Start a check-in and we’ll build one for you.</p>
          <Button variant="light" onClick={() => start()}>Start check-in</Button>
        </div>

        <Eyebrow className="mt-12">Library</Eyebrow>
        <H1 className="mt-3">Workouts</H1>

        <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Body area">
          {GROUPS.map((g) => (
            <Chip key={g.id} on={group === g.id} onClick={() => setGroup(g.id)} style={group === g.id && AREA_COLOR[g.id] ? { background: AREA_COLOR[g.id].fg, borderColor: AREA_COLOR[g.id].fg } : undefined}>
              {g.label}
            </Chip>
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Length">
          {LENGTHS.map((l) => (
            <Chip key={l.id} on={len === l.id} onClick={() => setLen(l.id)} className={len === l.id ? "border-k-sage bg-k-sageSoft text-k-ink" : ""}>
              {l.label}
            </Chip>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => (
            <button key={p.id} type="button" onClick={() => start({ preset: p })} className="k-card overflow-hidden text-left transition hover:-translate-y-0.5">
              <Photo src={presetArt(p.id)} alt={p.photo} label={p.photo} className="m-2 aspect-[4/3] rounded-[10px]" style={{ background: areaColor(p.group).bg }} />
              <div className="px-4 pb-4 pt-1">
                <p className="font-kserif text-[21px] leading-tight">{p.title}</p>
                <p className="mt-1 text-[13.5px] font-medium" style={{ color: areaColor(p.group).fg }}>
                  {p.minutes} min · {groupLabel(p)}
                </p>
                <Tag className="mt-2.5">{p.level}</Tag>
              </div>
            </button>
          ))}
        </div>
        {!list.length && <p className="mt-10 text-[15px] text-k-mute">Nothing matches those filters yet.</p>}
        <p className="mt-10 text-[13px] leading-relaxed text-k-mute">Every workout starts with a quick safety check, then the moves are picked for you from the same rules as a check-in.</p>
      </div>
      {modal}
    </AppLayout>
  );
}
