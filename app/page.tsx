import { ArrowRight, CheckCircle2, Layers3, ShieldCheck, Sparkles, Users } from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { ButtonLink } from "@/components/ui/button";

const highlights = [
  {
    title: "Structured without feeling heavy",
    description: "Capture quickly, sort with categories, and keep your workspace calm as notes grow.",
    icon: Layers3
  },
  {
    title: "Sharing built into the workflow",
    description: "Give teammates view or edit access without losing clear ownership boundaries.",
    icon: Users
  },
  {
    title: "Focused and calm",
    description: "A clean workspace helps notes stay readable, organized, and easy to act on.",
    icon: Sparkles
  }
];

export default function HomePage() {
  return (
    <main className="pb-16">
      <SiteHeader />

      <section className="page-shell pt-6">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="eyebrow">NotesKeeper V1</p>
            <h1 className="mt-6 max-w-3xl font-display text-5xl font-semibold leading-tight sm:text-6xl">
              Keep notes clean, collaborative, and easy to return to.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-foreground/72">
              NotesKeeper gives you a polished place to write, organize with categories, and share
              notes with teammates without turning note-taking into overhead.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink href="/auth" className="gap-2">
                Start free
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
            <div className="mt-10 flex flex-wrap gap-5 text-sm text-foreground/68">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                Authentication-ready
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                Category-driven organization
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success" />
                Share permissions planned in
              </span>
            </div>
          </div>

          <div className="panel overflow-hidden p-3 shadow-glow">
            <div className="rounded-[1.8rem] border border-border/70 bg-[linear-gradient(145deg,rgba(255,255,255,0.65),rgba(255,255,255,0.25))] p-5 dark:bg-[linear-gradient(145deg,rgba(36,41,51,0.92),rgba(20,24,32,0.78))]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.22em] text-foreground/55">Today</p>
                  <h2 className="mt-2 text-2xl font-semibold">Workspace snapshot</h2>
                </div>
                <ShieldCheck className="h-8 w-8 text-secondary" />
              </div>
              <div className="mt-5 grid gap-3">
                <div className="rounded-3xl bg-primary/10 p-4">
                  <p className="text-sm font-semibold text-foreground/75">Pinned note</p>
                  <p className="mt-2 text-lg font-semibold">Launch checklist</p>
                  <p className="mt-2 text-sm text-foreground/68">
                    Finalize onboarding, permissions, and deployment checks.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl bg-muted/70 p-4">
                    <p className="text-sm text-foreground/60">Categories</p>
                    <p className="mt-2 text-3xl font-semibold">4</p>
                  </div>
                  <div className="rounded-3xl bg-muted/70 p-4">
                    <p className="text-sm text-foreground/60">Shared notes</p>
                    <p className="mt-2 text-3xl font-semibold">2</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell mt-10 grid gap-5 lg:grid-cols-3">
        {highlights.map((item) => {
          const Icon = item.icon;

          return (
            <article key={item.title} className="panel p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-5 text-xl font-semibold">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-foreground/72">{item.description}</p>
            </article>
          );
        })}
      </section>
    </main>
  );
}
