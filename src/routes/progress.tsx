import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CRITERIA, TRACKS } from "../lib/questions";
import { average, clearSessions, loadSessions, type Session } from "../lib/sessions";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "تطوّري — مِراس" },
      { name: "description", content: "تابع تقييماتك الذاتية في مقابلات التدريب وشاهد تحسّنك مع الوقت." },
      { property: "og:title", content: "تطوّري — مِراس" },
      { property: "og:description", content: "تابع تقييماتك الذاتية وشاهد تحسّنك مع الوقت." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Progress,
});

function Chart({ sessions }: { sessions: Session[] }) {
  const pts = sessions.map(average);
  const W = 600, H = 220, P = 24;
  const x = (i: number) => (pts.length === 1 ? W / 2 : P + (i * (W - 2 * P)) / (pts.length - 1));
  const y = (v: number) => H - P - ((v - 1) / 4) * (H - 2 * P);
  const line = pts.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ direction: "ltr" }} role="img" aria-label="منحنى متوسط التقييم">
      {[1, 2, 3, 4, 5].map((v) => (
        <g key={v}><line x1={P} x2={W - P} y1={y(v)} y2={y(v)} stroke="var(--border)" /><text x={4} y={y(v) + 4} fontSize="10" fill="var(--muted-foreground)">{v}</text></g>
      ))}
      {pts.length > 1 && <path d={`${line} L${x(pts.length - 1)},${H - P} L${x(0)},${H - P} Z`} fill="var(--primary)" opacity="0.12" />}
      <path d={line} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" />
      {pts.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="4.5" fill="var(--background)" stroke="var(--primary)" strokeWidth="2.5" />)}
    </svg>
  );
}

function Progress() {
  const [sessions, setSessions] = useState<Session[] | null>(null);
  useEffect(() => setSessions(loadSessions()), []);
  if (sessions === null) return <main className="mx-auto max-w-6xl px-5" />;

  if (!sessions.length) return (
    <main className="mx-auto max-w-2xl px-5 py-24 text-center">
      <h1 className="text-4xl font-bold">لا توجد جلسات بعد</h1>
      <p className="mt-4 text-muted-foreground">أجب على سؤالك الأول وقيّم نفسك، وسيبدأ منحنى تطوّرك بالظهور هنا.</p>
      <Link to="/practice" className="mt-8 inline-block rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground">ابدأ جلسة تدريب</Link>
    </main>
  );

  const avgAll = sessions.reduce((a, s) => a + average(s), 0) / sessions.length;
  const half = Math.ceil(sessions.length / 2);
  const early = sessions.slice(0, half), late = sessions.slice(half);
  const delta = late.length ? late.reduce((a, s) => a + average(s), 0) / late.length - early.reduce((a, s) => a + average(s), 0) / early.length : 0;
  const totalMin = Math.round(sessions.reduce((a, s) => a + s.seconds, 0) / 60);

  return (
    <main className="mx-auto max-w-6xl px-5 pb-24">
      <h1 className="text-4xl font-bold md:text-5xl">تطوّرك</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["الإجابات", String(sessions.length)],
          ["متوسط التقييم", `${avgAll.toFixed(1)} / ٥`],
          ["التحسّن", `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}`],
          ["دقائق التدريب", String(totalMin)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-border bg-card p-6">
            <p className="text-sm text-muted-foreground">{k}</p>
            <p className="mt-2 font-display text-4xl text-primary">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="rounded-3xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold">متوسط التقييم عبر الجلسات</h2>
          <div className="mt-4"><Chart sessions={sessions} /></div>
        </section>
        <section className="rounded-3xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold">حسب المعيار</h2>
          <div className="mt-6 space-y-5">
            {CRITERIA.map((c) => {
              const v = sessions.reduce((a, s) => a + s.scores[c.id], 0) / sessions.length;
              return (
                <div key={c.id}>
                  <div className="flex justify-between text-sm"><span>{c.name}</span><span className="tabular-nums text-muted-foreground">{v.toFixed(1)}</span></div>
                  <div className="mt-2 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-accent-2" style={{ width: `${(v / 5) * 100}%` }} /></div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-3xl border border-border bg-card p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold">آخر الإجابات</h2>
          <button onClick={() => { if (confirm("حذف كل الجلسات؟")) { clearSessions(); setSessions([]); } }} className="text-sm text-muted-foreground hover:text-destructive">مسح السجل</button>
        </div>
        <ul className="mt-4 divide-y divide-border">
          {[...sessions].reverse().slice(0, 12).map((s) => (
            <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-4">
              <div className="min-w-0">
                <p className="truncate font-semibold">{s.question}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {TRACKS.find((t) => t.id === s.trackId)?.name} · {new Date(s.date).toLocaleDateString("ar")}{s.note ? ` · ${s.note}` : ""}
                </p>
              </div>
              <span className="self-center rounded-full bg-secondary px-3 py-1 font-display text-primary">{average(s).toFixed(1)}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
