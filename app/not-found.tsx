import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell flex min-h-screen items-center justify-center">
      <div className="panel max-w-lg p-8 text-center">
        <p className="eyebrow">Missing note</p>
        <h1 className="mt-4 font-display text-4xl font-semibold">We couldn't find that page.</h1>
        <p className="mt-4 text-foreground/72">
          The route exists, but this particular note id does not. Head back to the dashboard to
          pick a different note.
        </p>
        <Link
          href="/notes"
          className="mt-6 inline-flex rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-white"
        >
          Back to notes
        </Link>
      </div>
    </main>
  );
}
