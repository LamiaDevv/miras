import { createFileRoute, Link } from "@tanstack/react-router";
import { TRACKS } from "../lib/questions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "مِراس — تدرّب على مقابلة العمل قبل أن تدخلها" },
      { name: "description", content: "بنك أسئلة حسب التخصص، مؤقت للإجابة، وتقييم ذاتي يُظهر تطورك مع الوقت." },
      { property: "og:title", content: "مِراس — مدرّب مقابلات العمل" },
      { property: "og:description", content: "بنك أسئلة حسب التخصص، مؤقت للإجابة، وتقييم ذاتي يُظهر تطورك." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-24">
      <section className="grid items-center gap-12 py-12 md:grid-cols-[1.2fr_1fr] md:py-20">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-sm text-muted-foreground">
            <span className="size-2 rounded-full bg-accent-2" /> مِراس: المِران الذي يصنع الثقة
          </p>
          <h1 className="text-5xl leading-[1.15] font-bold md:text-7xl">
            المقابلة الحقيقية <span className="text-primary">ليست</span> أول مرة تُجيب فيها.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            اختر تخصصك، شغّل المؤقت، وأجب بصوتٍ عالٍ. بعدها قيّم نفسك بصدق، وشاهد كيف تتحسّن إجاباتك جلسةً بعد جلسة.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/practice" className="rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground shadow-[0_12px_40px_-12px_var(--primary)] transition hover:-translate-y-0.5">
              ابدأ جلسة تدريب
            </Link>
            <Link to="/progress" className="rounded-full border border-border px-7 py-3.5 font-semibold hover:bg-secondary">
              شاهد تطوّرك
            </Link>
          </div>
        </div>
        <div className="grain rounded-3xl border border-border bg-card p-7 shadow-2xl">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>هندسة البرمجيات · سؤال ٣ من ٨</span>
            <span className="rounded-full bg-accent px-3 py-1 font-semibold text-accent-foreground tabular-nums">01:24</span>
          </div>
          <p className="mt-6 font-display text-2xl leading-snug">حدّثنا عن خلل صعب تتبّعته وكيف وجدت سببه.</p>
          <div className="mt-8 space-y-3">
            {[["الوضوح", 80], ["البنية", 60], ["الأمثلة والأرقام", 40], ["الثقة", 100]].map(([n, w]) => (
              <div key={n} className="grid grid-cols-[7rem_1fr] items-center gap-3 text-sm">
                <span className="text-muted-foreground">{n}</span>
                <div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${w}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-3">
        {[
          ["٠١", "بنك أسئلة حسب تخصصك", "ستة مسارات من الأسئلة العامة إلى القيادة والمالية والتصميم."],
          ["٠٢", "مؤقت يحاكي الضغط", "حدّد وقت الإجابة، وتعوّد على قول المهم في الوقت المتاح."],
          ["٠٣", "تقييم ذاتي ورسم تطور", "أربعة معايير بعد كل إجابة، ومنحنى يُريك أين تتحسّن."],
        ].map(([n, t, d]) => (
          <div key={n} className="bg-background p-8">
            <span className="font-display text-4xl text-primary">{n}</span>
            <h3 className="mt-4 text-xl font-bold">{t}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      <section className="mt-20">
        <h2 className="text-3xl font-bold">اختر مسارك</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TRACKS.map((t) => (
            <Link key={t.id} to="/practice" search={{ track: t.id }} className="group rounded-2xl border border-border bg-card p-6 transition hover:border-primary">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">{t.name}</h3>
                <span className="text-muted-foreground transition group-hover:-translate-x-1 group-hover:text-primary">←</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{t.tagline} · {t.questions.length} أسئلة</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
