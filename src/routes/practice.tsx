import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CRITERIA, TRACKS, type CriterionId } from "../lib/questions";
import { saveSession } from "../lib/sessions";

export const Route = createFileRoute("/practice")({
  validateSearch: (s: Record<string, unknown>): { track?: string } =>
    typeof s["track"] === "string" ? { track: s["track"] } : {},
  head: () => ({
    meta: [
      { title: "جلسة تدريب — مِراس" },
      { name: "description", content: "أجب على أسئلة مقابلة حسب تخصصك مع مؤقت، ثم قيّم إجابتك." },
      { property: "og:title", content: "جلسة تدريب — مِراس" },
      { property: "og:description", content: "أجب على أسئلة مقابلة حسب تخصصك مع مؤقت، ثم قيّم إجابتك." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Practice,
});

const LIMITS = [60, 120, 180];
const fmt = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
const emptyScores = (): Record<CriterionId, number> => ({ clarity: 0, structure: 0, evidence: 0, confidence: 0 });

function Practice() {
  const { track: trackParam } = Route.useSearch();
  const navigate = Route.useNavigate();
  const track = TRACKS.find((t) => t.id === trackParam) ?? TRACKS[0]!;
  const [index, setIndex] = useState(0);
  const [limit, setLimit] = useState(120);
  const [elapsed, setElapsed] = useState(0);
  const [phase, setPhase] = useState<"ready" | "running" | "review" | "saved">("ready");
  const [scores, setScores] = useState(emptyScores);
  const [note, setNote] = useState("");
  const question = track.questions[index % track.questions.length] ?? "";

  useEffect(() => { reset(0); }, [track.id]);
  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  function reset(i: number) {
    setIndex(i); setElapsed(0); setPhase("ready"); setScores(emptyScores()); setNote("");
  }
  const over = elapsed > limit;
  const progress = Math.min(elapsed / limit, 1);
  const complete = useMemo(() => Object.values(scores).every((v) => v > 0), [scores]);

  function save() {
    saveSession({ id: crypto.randomUUID(), date: new Date().toISOString(), trackId: track.id, question, seconds: elapsed, limit, scores, note });
    setPhase("saved");
  }

  return (
    <main className="mx-auto max-w-6xl px-5 pb-24">
      <div className="flex gap-2 overflow-x-auto pb-2">
        {TRACKS.map((t) => (
          <button key={t.id} onClick={() => navigate({ to: ".", search: { track: t.id } })}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${t.id === track.id ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}>
            {t.name}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="grain rounded-3xl border border-border bg-card p-7 md:p-10">
          <p className="text-sm text-muted-foreground">{track.name} · سؤال {(index % track.questions.length) + 1} من {track.questions.length}</p>
          <h1 className="mt-5 text-3xl leading-snug font-bold md:text-4xl">{question}</h1>

          {phase === "review" || phase === "saved" ? (
            <div className="mt-10">
              <h2 className="text-xl font-bold">كيف كانت إجابتك؟</h2>
              <p className="mt-1 text-sm text-muted-foreground">استغرقت {fmt(elapsed)} من {fmt(limit)}. كن صادقاً، فالتقييم لك وحدك.</p>
              <div className="mt-6 space-y-5">
                {CRITERIA.map((c) => (
                  <div key={c.id} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <div className="min-w-0"><p className="font-semibold">{c.name}</p><p className="text-sm text-muted-foreground">{c.hint}</p></div>
                    <div className="flex gap-1.5" role="radiogroup" aria-label={c.name}>
                      {[1, 2, 3, 4, 5].map((v) => (
                        <button key={v} role="radio" aria-checked={scores[c.id] === v} aria-label={`${c.name} ${v}`} disabled={phase === "saved"}
                          onClick={() => setScores((s) => ({ ...s, [c.id]: v }))}
                          className={`size-10 rounded-xl border text-sm font-semibold transition ${scores[c.id] >= v ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}>
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} disabled={phase === "saved"} placeholder="ملاحظة لنفسك: ما الذي ستحسّنه في المرة القادمة؟"
                className="mt-6 min-h-24 w-full rounded-2xl border border-input bg-background p-4 outline-hidden focus:border-primary" />
              <div className="mt-6 flex flex-wrap gap-3">
                {phase === "saved" ? (
                  <>
                    <button onClick={() => reset(index + 1)} className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">السؤال التالي</button>
                    <Link to="/progress" className="rounded-full border border-border px-6 py-3 font-semibold">شاهد تطوّرك</Link>
                    <span className="self-center text-sm text-accent-2">✓ حُفظ التقييم</span>
                  </>
                ) : (
                  <>
                    <button onClick={save} disabled={!complete} className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-40">حفظ التقييم</button>
                    <button onClick={() => reset(index)} className="rounded-full border border-border px-6 py-3 font-semibold">أعد المحاولة</button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-10 flex flex-wrap gap-3">
              {phase === "ready" ? (
                <button onClick={() => setPhase("running")} className="rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground">ابدأ الإجابة</button>
              ) : (
                <button onClick={() => setPhase("review")} className="rounded-full bg-accent px-7 py-3.5 font-semibold text-accent-foreground">أنهيت إجابتي</button>
              )}
              <button onClick={() => reset(index + 1)} className="rounded-full border border-border px-7 py-3.5 font-semibold">تخطَّ السؤال</button>
            </div>
          )}
        </section>

        <aside className="rounded-3xl border border-border bg-card p-7">
          <div className="relative mx-auto grid size-52 place-items-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
              <circle cx="50" cy="50" r="45" fill="none" stroke="var(--muted)" strokeWidth="5" />
              <circle cx="50" cy="50" r="45" fill="none" stroke={over ? "var(--accent)" : "var(--primary)"} strokeWidth="5" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 45} strokeDashoffset={2 * Math.PI * 45 * (1 - progress)} className="transition-all duration-1000 ease-linear" />
            </svg>
            <div className="text-center">
              <p className={`font-display text-5xl tabular-nums ${over ? "text-accent" : ""}`} aria-live="polite">{fmt(over ? elapsed - limit : limit - elapsed)}</p>
              <p className="mt-1 text-sm text-muted-foreground">{over ? "تجاوزت الوقت" : phase === "running" ? "متبقٍ" : "الوقت المتاح"}</p>
            </div>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">مدة الإجابة</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {LIMITS.map((l) => (
              <button key={l} disabled={phase !== "ready"} onClick={() => setLimit(l)}
                className={`rounded-xl border py-2 text-sm disabled:opacity-50 ${limit === l ? "border-primary text-primary" : "border-border"}`}>
                {l / 60} د
              </button>
            ))}
          </div>
          <div className="mt-6 rounded-2xl bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground">نصيحة</p>
            أجب بصوت مسموع كأنك أمام اللجنة. استخدم بنية: الموقف، المهمة، ما فعلته، والنتيجة.
          </div>
        </aside>
      </div>
    </main>
  );
}
